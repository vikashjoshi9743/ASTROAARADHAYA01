import crypto from 'node:crypto';
import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { z, ZodError } from 'zod';
import { getIstDateString } from '../api/_lib/http.js';
import {
  adminLoginSchema,
  FESTIVAL_PLACEMENTS,
  idParamSchema,
  MAX_BASE64_UPLOAD_CHARS,
  patchPublishSchema,
  validateUploadFile,
  type FestivalPlacement,
} from '../api/_lib/validation.js';
import {
  assertDevelopmentOnly,
  claimLocalAdminAccount,
  createLocalFestival,
  deleteLocalFestival,
  getActiveLocalAdminById,
  getLocalFestivalById,
  isLocalAdminSetupRequired,
  listLocalFestivalsForAdmin,
  listLocalFestivalsPublic,
  localFestivalPayloadSchema,
  patchLocalFestivalPublish,
  resolveSafeUploadPath,
  saveLocalUploadFile,
  updateLocalFestival,
  verifyLocalAdminCredentials,
} from './localFestivalStore.js';

const SESSION_COOKIE_NAME = 'aa_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const MAX_JSON_BODY_BYTES = 4_600_000; // safely supports 3 MB base64 uploads
const MAX_FAILED_ATTEMPTS = 5;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const PLACEMENT_SET = new Set<string>(FESTIVAL_PLACEMENTS);

// In-memory session signing secret for local dev (uses SESSION_SECRET env var when configured).
const EPHEMERAL_DEV_SECRET = crypto.randomBytes(32).toString('hex');

interface SessionPayload {
  sub: number;
  email: string;
  iat: number;
  exp: number;
}

const uploadPayloadSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  contentType: z.string().trim().toLowerCase(),
  dataBase64: z.string().trim().min(16),
});

const EXT_BY_MIME: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

const MIME_BY_EXT: Record<string, string> = {
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 32) return configured;
  return EPHEMERAL_DEV_SECRET;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

function signPayload(encodedPayload: string, secret: string): string {
  return base64UrlEncode(
    crypto.createHmac('sha256', secret).update(encodedPayload).digest()
  );
}

function createSessionToken(adminId: number, email: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: adminId,
    email: email.trim().toLowerCase(),
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  return `${encoded}.${signPayload(encoded, getSessionSecret())}`;
}

function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = signPayload(encoded, getSessionSecret());
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded).toString('utf8')) as Partial<SessionPayload>;
    if (
      typeof parsed.sub !== 'number' ||
      !Number.isInteger(parsed.sub) ||
      typeof parsed.email !== 'string' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (parsed.exp <= Math.floor(Date.now() / 1000)) return null;
    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const raw = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(raw);
    } catch {
      out[key] = raw;
    }
  }
  return out;
}

function isHttpsRequest(req: IncomingMessage): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return Boolean((req.socket as { encrypted?: boolean } | undefined)?.encrypted);
}

function setSessionCookie(req: IncomingMessage, res: ServerResponse, token: string): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
    'HttpOnly',
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: IncomingMessage, res: ServerResponse): void {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
    'HttpOnly',
  ];
  if (isHttpsRequest(req)) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function isSameOrigin(req: IncomingMessage): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // non-browser curl/same-origin requests without Origin header
  try {
    const parsedOrigin = new URL(origin);
    const forwardedHost = req.headers['x-forwarded-host'];
    const hostHeader =
      typeof forwardedHost === 'string' && forwardedHost.length > 0
        ? forwardedHost.split(',')[0].trim()
        : req.headers.host;
    if (!hostHeader) return false;
    return parsedOrigin.host.toLowerCase() === hostHeader.toLowerCase();
  } catch {
    return false;
  }
}

export function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  cacheControl = 'no-store'
): void {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(payload);
}

export function readJsonBody(req: IncomingMessage, maxBytes = MAX_JSON_BODY_BYTES): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8').trim();
      if (!text) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(text));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export function getAuthenticatedAdmin(req: IncomingMessage): { id: number; email: string } | null {
  const cookies = parseCookies(req.headers.cookie);
  const payload = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!payload) return null;
  return getActiveLocalAdminById(payload.sub);
}

function hasValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function sanitizeSlug(rawName: string): string {
  const base = rawName.replace(/\.[^.]+$/, '');
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'festival-banner';
}

function getRateLimitKey(req: IncomingMessage, email: string): string {
  const fwd = req.headers['x-forwarded-for'];
  const ip =
    typeof fwd === 'string' && fwd.length > 0
      ? fwd.split(',')[0].trim()
      : req.socket?.remoteAddress || 'local';
  return crypto.createHash('sha256').update(`${ip}::${email}`).digest('hex');
}

function checkRateLimit(key: string): number {
  const rec = loginAttempts.get(key);
  if (!rec) return 0;
  const now = Date.now();
  if (now > rec.resetAt) {
    loginAttempts.delete(key);
    return 0;
  }
  if (rec.count >= MAX_FAILED_ATTEMPTS) {
    return Math.max(1, Math.ceil((rec.resetAt - now) / 1000));
  }
  return 0;
}

function recordFailure(key: string): void {
  const now = Date.now();
  const rec = loginAttempts.get(key);
  if (!rec || now > rec.resetAt) {
    loginAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return;
  }
  rec.count += 1;
}

export function handleError(res: ServerResponse, error: unknown): void {
  if (error instanceof ZodError) {
    sendJson(res, 400, {
      error: 'Invalid request data.',
      details: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }
  if (error instanceof Error && error.message === 'PAYLOAD_TOO_LARGE') {
    sendJson(res, 413, {
      error: 'Image payload is too large. Please upload a WebP, JPEG, or PNG image of 3 MB or smaller.',
    });
    return;
  }
  if (error instanceof SyntaxError) {
    sendJson(res, 400, { error: 'Malformed JSON body.' });
    return;
  }
  console.error('[local-festival-api]', error instanceof Error ? error.message : 'Unknown error');
  sendJson(res, 500, { error: 'Internal server error.' });
}

/**
 * Handles all `/api/*` requests for local JSON + local upload development.
 * Returns `true` if the request was handled, `false` to fall through to Vite.
 */
export async function handleLocalFestivalApi(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  assertDevelopmentOnly();

  const rawUrl = req.url || '/';
  const parsedUrl = new URL(rawUrl, 'http://localhost');
  const pathname = parsedUrl.pathname;
  const method = (req.method || 'GET').toUpperCase();

  if (!pathname.startsWith('/api/')) return false;
  if (pathname === '/api/services' || pathname.startsWith('/api/services/')) return false;
  if (pathname === '/api/banners' || pathname.startsWith('/api/banners/')) return false;
  if (pathname === '/api/site-settings' || pathname.startsWith('/api/site-settings/')) return false;
  if (pathname === '/api/reviews' || pathname.startsWith('/api/reviews/')) return false;
  if (pathname === '/api/faqs' || pathname.startsWith('/api/faqs/')) return false;
  if (pathname === '/api/guides' || pathname.startsWith('/api/guides/')) return false;
  if (pathname === '/api/leads' || pathname.startsWith('/api/leads/')) return false;

  // Guard state-changing cookie-authenticated requests against cross-origin CSRF.
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !isSameOrigin(req)) {
    sendJson(res, 403, { error: 'Cross-origin request blocked.' });
    return true;
  }

  try {
    // 1. Serve local uploaded festival images
    if (pathname.startsWith('/api/local-uploads/')) {
      if (method !== 'GET' && method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      let filename: string;
      try {
        filename = decodeURIComponent(pathname.slice('/api/local-uploads/'.length));
      } catch {
        sendJson(res, 400, { error: 'Invalid upload filename.' });
        return true;
      }
      const safePath = resolveSafeUploadPath(filename);
      if (!safePath || !fs.existsSync(safePath)) {
        sendJson(res, 404, { error: 'Image not found.' });
        return true;
      }
      const ext = filename.split('.').pop()?.toLowerCase() ?? '';
      const mime = MIME_BY_EXT[ext] ?? 'application/octet-stream';
      const stat = fs.statSync(safePath);
      res.statusCode = 200;
      res.setHeader('Content-Type', mime);
      res.setHeader('Content-Length', String(stat.size));
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (method === 'HEAD') {
        res.end();
        return true;
      }
      fs.createReadStream(safePath).pipe(res);
      return true;
    }

    // 2. GET /api/auth/me
    if (pathname === '/api/auth/me') {
      if (method !== 'GET') {
        res.setHeader('Allow', 'GET');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      if (isLocalAdminSetupRequired()) {
        sendJson(res, 401, {
          authenticated: false,
          setupRequired: true,
          error: 'First-time local admin setup required.',
        });
        return true;
      }
      const admin = getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { authenticated: false, setupRequired: false, error: 'Authentication required.' });
        return true;
      }
      sendJson(res, 200, { authenticated: true, setupRequired: false, admin });
      return true;
    }

    // 3. POST /api/auth/setup (one-time dev-only local admin account creation)
    if (pathname === '/api/auth/setup') {
      if (method !== 'POST') {
        res.setHeader('Allow', 'POST');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      if (!isLocalAdminSetupRequired()) {
        sendJson(res, 409, { error: 'Local admin account is already configured.' });
        return true;
      }
      const body = await readJsonBody(req, 64_000);
      const { email, password } = adminLoginSchema.parse(body);
      try {
        const created = await claimLocalAdminAccount(email, password);
        const token = createSessionToken(created.id, created.email);
        setSessionCookie(req, res, token);
        sendJson(res, 201, {
          ok: true,
          admin: { id: created.id, email: created.email },
        });
      } catch (err) {
        if (
          (err instanceof Error && err.message === 'ALREADY_CONFIGURED') ||
          (err as NodeJS.ErrnoException)?.code === 'EEXIST'
        ) {
          sendJson(res, 409, { error: 'Local admin account is already configured.' });
          return true;
        }
        throw err;
      }
      return true;
    }

    // 4. POST /api/auth/login
    if (pathname === '/api/auth/login') {
      if (method !== 'POST') {
        res.setHeader('Allow', 'POST');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      if (isLocalAdminSetupRequired()) {
        sendJson(res, 409, {
          error: 'Please complete first-time local admin setup first.',
          setupRequired: true,
        });
        return true;
      }
      const body = await readJsonBody(req, 64_000);
      const { email, password } = adminLoginSchema.parse(body);
      const rateKey = getRateLimitKey(req, email);
      const retryAfter = checkRateLimit(rateKey);
      if (retryAfter > 0) {
        res.setHeader('Retry-After', String(retryAfter));
        sendJson(res, 429, {
          error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
        });
        return true;
      }

      const admin = await verifyLocalAdminCredentials(email, password);
      if (!admin) {
        recordFailure(rateKey);
        sendJson(res, 401, { error: 'Invalid email or password.' });
        return true;
      }
      loginAttempts.delete(rateKey);
      const token = createSessionToken(admin.id, admin.email);
      setSessionCookie(req, res, token);
      sendJson(res, 200, { ok: true, admin });
      return true;
    }

    // 5. POST /api/auth/logout
    if (pathname === '/api/auth/logout') {
      if (method !== 'POST') {
        res.setHeader('Allow', 'POST');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      clearSessionCookie(req, res);
      sendJson(res, 200, { ok: true });
      return true;
    }

    // 6. POST /api/festivals/upload (admin only, local disk storage)
    if (pathname === '/api/festivals/upload') {
      if (method !== 'POST') {
        res.setHeader('Allow', 'POST');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const admin = getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: 'Authentication required.' });
        return true;
      }
      const body = await readJsonBody(req, MAX_JSON_BODY_BYTES);
      const parsed = uploadPayloadSchema.parse(body);
      const cleanBase64 = parsed.dataBase64.replace(/^data:[^;]+;base64,/i, '');
      if (cleanBase64.length > MAX_BASE64_UPLOAD_CHARS) {
        sendJson(res, 413, {
          error: 'Image payload is too large. Please upload a WebP, JPEG, or PNG image of 3 MB or smaller.',
        });
        return true;
      }
      const buffer = Buffer.from(cleanBase64, 'base64');
      const check = validateUploadFile(parsed.contentType, buffer.byteLength);
      if (!check.ok) {
        sendJson(res, check.error?.includes('3 MB') ? 413 : 400, { error: check.error });
        return true;
      }
      if (!hasValidImageMagicBytes(buffer, parsed.contentType)) {
        sendJson(res, 400, {
          error: 'Uploaded file contents do not match the declared image type.',
        });
        return true;
      }

      const ext = EXT_BY_MIME[parsed.contentType];
      const safeName = `${sanitizeSlug(parsed.filename)}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const saved = saveLocalUploadFile(safeName, buffer);
      sendJson(res, 201, {
        ok: true,
        url: saved.url,
        pathname: saved.pathname,
        contentType: parsed.contentType,
        size: buffer.byteLength,
      });
      return true;
    }

    // 7. GET / POST /api/festivals
    if (pathname === '/api/festivals') {
      if (method === 'GET') {
        const scope = (parsedUrl.searchParams.get('scope') || 'public').trim().toLowerCase();
        const todayIst = getIstDateString();

        if (scope === 'admin') {
          const admin = getAuthenticatedAdmin(req);
          if (!admin) {
            sendJson(res, 401, { error: 'Authentication required.' });
            return true;
          }
          sendJson(res, 200, {
            festivals: listLocalFestivalsForAdmin(),
            todayIst,
          });
          return true;
        }

        const placementParam = (parsedUrl.searchParams.get('placement') || '').trim();
        if (placementParam && !PLACEMENT_SET.has(placementParam)) {
          sendJson(res, 400, { error: 'Invalid placement filter.' });
          return true;
        }
        const festivals = listLocalFestivalsPublic(
          todayIst,
          placementParam ? (placementParam as FestivalPlacement) : undefined
        );
        sendJson(res, 200, { festivals, todayIst }, 'no-store');
        return true;
      }

      if (method === 'POST') {
        const admin = getAuthenticatedAdmin(req);
        if (!admin) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        const input = localFestivalPayloadSchema.parse(await readJsonBody(req, 256_000));
        const created = createLocalFestival(input);
        sendJson(res, 201, { festival: created });
        return true;
      }

      res.setHeader('Allow', 'GET, POST');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    // 8. GET / PUT / PATCH / DELETE /api/festivals/:id
    if (pathname.startsWith('/api/festivals/')) {
      const idRaw = pathname.slice('/api/festivals/'.length);
      if (!idRaw || idRaw.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      if (!['GET', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        res.setHeader('Allow', 'GET, PUT, PATCH, DELETE');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const admin = getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: 'Authentication required.' });
        return true;
      }
      const id = idParamSchema.parse(idRaw);

      if (method === 'GET') {
        const found = getLocalFestivalById(id);
        if (!found) {
          sendJson(res, 404, { error: 'Festival offer not found.' });
          return true;
        }
        sendJson(res, 200, { festival: found });
        return true;
      }

      if (method === 'PUT') {
        const input = localFestivalPayloadSchema.parse(await readJsonBody(req, 256_000));
        const updated = updateLocalFestival(id, input);
        if (!updated) {
          sendJson(res, 404, { error: 'Festival offer not found.' });
          return true;
        }
        sendJson(res, 200, { festival: updated });
        return true;
      }

      if (method === 'PATCH') {
        const { is_published } = patchPublishSchema.parse(await readJsonBody(req, 64_000));
        const updated = patchLocalFestivalPublish(id, is_published === 1);
        if (!updated) {
          sendJson(res, 404, { error: 'Festival offer not found.' });
          return true;
        }
        sendJson(res, 200, { festival: updated });
        return true;
      }

      // DELETE
      const deleted = deleteLocalFestival(id);
      if (!deleted) {
        sendJson(res, 404, { error: 'Festival offer not found.' });
        return true;
      }
      sendJson(res, 200, { ok: true, id });
      return true;
    }

    sendJson(res, 404, { error: 'API route not found.' });
    return true;
  } catch (error) {
    handleError(res, error);
    return true;
  }
}
