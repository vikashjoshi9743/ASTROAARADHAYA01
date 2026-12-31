import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ZodError } from 'zod';
import { executeStatement, queryRows } from './db.js';

/**
 * Returns today's date as YYYY-MM-DD in India Standard Time (Asia/Kolkata).
 */
export function getIstDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Sends a clean JSON response with safe cache headers.
 */
export function sendJson(
  res: VercelResponse,
  status: number,
  body: unknown,
  cacheControl = 'no-store'
): void {
  res.setHeader('Cache-Control', cacheControl);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.status(status).json(body);
}

/**
 * Verifies allowed HTTP methods; replies 405 with Allow header if disallowed.
 */
export function allowMethods(
  req: VercelRequest,
  res: VercelResponse,
  methods: readonly string[]
): boolean {
  const method = (req.method ?? '').toUpperCase();
  if (!methods.includes(method)) {
    res.setHeader('Allow', methods.join(', '));
    sendJson(res, 405, { error: `Method ${method || 'UNKNOWN'} not allowed.` });
    return false;
  }
  return true;
}

/**
 * Safely parses JSON request bodies (handles both pre-parsed Vercel bodies and raw strings).
 */
export function parseJsonBody(req: VercelRequest): unknown {
  if (req.body === undefined || req.body === null) return {};
  if (typeof req.body === 'string') {
    if (req.body.trim() === '') return {};
    return JSON.parse(req.body);
  }
  return req.body;
}

/**
 * Sanitizes errors so stack traces, SQL queries, or credentials are never leaked to clients.
 */
export function handleApiError(res: VercelResponse, error: unknown): void {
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

  if (error instanceof SyntaxError) {
    sendJson(res, 400, { error: 'Malformed JSON body.' });
    return;
  }

  // Log server-side only; return generic message to clients.
  console.error('[festival-api]', error instanceof Error ? error.message : 'Unknown error');
  sendJson(res, 500, { error: 'Internal server error.' });
}

/**
 * Extracts the client IP from X-Forwarded-For or socket address.
 */
export function getClientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Verifies Origin / Sec-Fetch-Site headers on state-changing requests to mitigate CSRF.
 * Returns false and sends 403 when a cross-origin request is detected.
 */
export function requireSameOrigin(req: VercelRequest, res: VercelResponse): boolean {
  const method = (req.method ?? '').toUpperCase();
  if (!STATE_CHANGING_METHODS.has(method)) return true;

  const fetchSite = req.headers['sec-fetch-site'];
  if (typeof fetchSite === 'string' && fetchSite.toLowerCase() === 'cross-site') {
    sendJson(res, 403, { error: 'Cross-site request blocked.' });
    return false;
  }

  const originHeader = req.headers.origin;
  if (!originHeader || typeof originHeader !== 'string') {
    // Allow same-origin / server-to-server calls without Origin header.
    return true;
  }

  let originHost = '';
  try {
    originHost = new URL(originHeader).host.toLowerCase();
  } catch {
    sendJson(res, 403, { error: 'Invalid Origin header.' });
    return false;
  }

  const rawHost = req.headers['x-forwarded-host'] ?? req.headers.host ?? '';
  const requestHost = (Array.isArray(rawHost) ? rawHost[0] : rawHost)
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (requestHost && originHost === requestHost) {
    return true;
  }

  const envSiteUrl = process.env.VITE_SITE_URL?.trim();
  if (envSiteUrl) {
    try {
      if (originHost === new URL(envSiteUrl).host.toLowerCase()) return true;
    } catch {
      // Ignore malformed env var
    }
  }

  sendJson(res, 403, { error: 'Cross-origin request blocked.' });
  return false;
}

const publicFallbackRateMap = new Map<string, { count: number; resetAt: number }>();

/**
 * DB-backed (with in-memory fallback) rate limiter for public write endpoints
 * such as POST /api/leads and POST /api/reviews/submit.
 * Reuses the PostgreSQL `admin_login_attempts` table with a namespaced SHA-256 key.
 */
export async function checkPublicRateLimit(
  req: VercelRequest,
  res: VercelResponse,
  bucket: string,
  maxRequests: number,
  windowMs: number
): Promise<boolean> {
  const ip = getClientIp(req);
  const key = crypto.createHash('sha256').update(`pub:${bucket}:${ip}`).digest('hex');
  const now = Date.now();
  const nextReset = now + windowMs;

  try {
    const rows = await queryRows<{ attempt_count: number; reset_at_ms: string | number }[]>(
      `SELECT attempt_count, reset_at_ms FROM admin_login_attempts WHERE attempt_key = ? LIMIT 1`,
      [key]
    );
    const existing = rows[0];
    if (existing) {
      const resetAt = Number(existing.reset_at_ms);
      if (now <= resetAt && Number(existing.attempt_count) >= maxRequests) {
        const retrySec = Math.max(1, Math.ceil((resetAt - now) / 1000));
        res.setHeader('Retry-After', String(retrySec));
        sendJson(res, 429, { error: 'Too many requests. Please wait a few minutes and try again.' });
        return false;
      }
    }

    await executeStatement(
      `INSERT INTO admin_login_attempts (attempt_key, attempt_count, reset_at_ms, updated_at)
       VALUES (?, 1, ?, NOW())
       ON CONFLICT (attempt_key) DO UPDATE SET
         attempt_count = CASE
           WHEN admin_login_attempts.reset_at_ms < ? THEN 1
           ELSE admin_login_attempts.attempt_count + 1
         END,
         reset_at_ms = CASE
           WHEN admin_login_attempts.reset_at_ms < ? THEN ?
           ELSE admin_login_attempts.reset_at_ms
         END,
         updated_at = NOW()`,
      [key, nextReset, now, now, nextReset]
    );
    return true;
  } catch {
    // Graceful fallback if DB rate-limit table is temporarily unreachable.
    const rec = publicFallbackRateMap.get(key);
    if (!rec || now > rec.resetAt) {
      publicFallbackRateMap.set(key, { count: 1, resetAt: nextReset });
      return true;
    }
    if (rec.count >= maxRequests) {
      const retrySec = Math.max(1, Math.ceil((rec.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySec));
      sendJson(res, 429, { error: 'Too many requests. Please wait a few minutes and try again.' });
      return false;
    }
    rec.count += 1;
    return true;
  }
}
