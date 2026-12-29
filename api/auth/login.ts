import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { RowDataPacket } from 'mysql2/promise';
import {
  createSessionToken,
  setSessionCookie,
  verifyPassword,
} from '../_lib/auth.js';
import { executeStatement, queryRows, type AdminUserRow } from '../_lib/db.js';
import {
  allowMethods,
  handleApiError,
  parseJsonBody,
  sendJson,
} from '../_lib/http.js';
import { adminLoginSchema } from '../_lib/validation.js';

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

interface AttemptRecord {
  count: number;
  resetAt: number;
}

interface LoginAttemptRow extends RowDataPacket {
  attempt_count: number;
  reset_at_ms: number;
}

// Fallback only when the shared TiDB rate-limit table cannot be accessed (e.g., restricted DDL).
const fallbackAttempts = new Map<string, AttemptRecord>();
let rateLimitTableReady = false;

function getClientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function getRateLimitKey(req: VercelRequest, email: string): string {
  return crypto
    .createHash('sha256')
    .update(`${getClientIp(req)}::${email}`)
    .digest('hex');
}

async function ensureRateLimitTable(): Promise<boolean> {
  if (rateLimitTableReady) return true;
  try {
    await executeStatement(`
      CREATE TABLE IF NOT EXISTS admin_login_attempts (
        attempt_key CHAR(64) NOT NULL PRIMARY KEY,
        attempt_count INT NOT NULL DEFAULT 0,
        reset_at_ms BIGINT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    rateLimitTableReady = true;
    return true;
  } catch (err) {
    console.warn(
      '[auth-rate-limit] Falling back to in-memory limiter:',
      err instanceof Error ? err.message : 'unavailable'
    );
    return false;
  }
}

async function getRemainingBlockSeconds(key: string): Promise<number> {
  const now = Date.now();
  if (await ensureRateLimitTable()) {
    try {
      const rows = await queryRows<LoginAttemptRow[]>(
        'SELECT attempt_count, reset_at_ms FROM admin_login_attempts WHERE attempt_key = ? LIMIT 1',
        [key]
      );
      const row = rows[0];
      if (!row) return 0;
      const resetAt = Number(row.reset_at_ms);
      if (now > resetAt) {
        await executeStatement('DELETE FROM admin_login_attempts WHERE attempt_key = ?', [key]);
        return 0;
      }
      if (Number(row.attempt_count) >= MAX_FAILED_ATTEMPTS) {
        return Math.max(1, Math.ceil((resetAt - now) / 1000));
      }
      return 0;
    } catch {
      // Fall through to in-memory check below.
    }
  }

  const rec = fallbackAttempts.get(key);
  if (!rec) return 0;
  if (now > rec.resetAt) {
    fallbackAttempts.delete(key);
    return 0;
  }
  if (rec.count >= MAX_FAILED_ATTEMPTS) {
    return Math.max(1, Math.ceil((rec.resetAt - now) / 1000));
  }
  return 0;
}

async function recordFailure(key: string): Promise<void> {
  const now = Date.now();
  const nextReset = now + WINDOW_MS;
  if (await ensureRateLimitTable()) {
    try {
      await executeStatement(
        `INSERT INTO admin_login_attempts (attempt_key, attempt_count, reset_at_ms)
         VALUES (?, 1, ?)
         ON DUPLICATE KEY UPDATE
           attempt_count = IF(reset_at_ms < ?, 1, attempt_count + 1),
           reset_at_ms = IF(reset_at_ms < ?, ?, reset_at_ms)`,
        [key, nextReset, now, now, nextReset]
      );
      return;
    } catch {
      // Fall through to in-memory record below.
    }
  }

  const rec = fallbackAttempts.get(key);
  if (!rec || now > rec.resetAt) {
    fallbackAttempts.set(key, { count: 1, resetAt: nextReset });
    return;
  }
  rec.count += 1;
}

async function clearFailures(key: string): Promise<void> {
  fallbackAttempts.delete(key);
  if (await ensureRateLimitTable()) {
    try {
      await executeStatement('DELETE FROM admin_login_attempts WHERE attempt_key = ?', [key]);
    } catch {
      // Ignore cleanup errors after successful auth.
    }
  }
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  if (!allowMethods(req, res, ['POST'])) return;

  try {
    const body = parseJsonBody(req);
    const { email, password } = adminLoginSchema.parse(body);
    const rateKey = getRateLimitKey(req, email);

    const retryAfterSeconds = await getRemainingBlockSeconds(rateKey);
    if (retryAfterSeconds > 0) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      sendJson(res, 429, {
        error: 'Too many failed login attempts. Please wait 15 minutes and try again.',
      });
      return;
    }

    const rows = await queryRows<AdminUserRow[]>(
      'SELECT id, email, password_hash, is_active FROM admin_users WHERE LOWER(TRIM(email)) = LOWER(?) LIMIT 1',
      [email]
    );

    const admin = rows[0];
    if (!admin || Number(admin.is_active) !== 1) {
      await recordFailure(rateKey);
      sendJson(res, 401, { error: 'Invalid email or password.' });
      return;
    }

    const matches = await verifyPassword(password, admin.password_hash);
    if (!matches) {
      await recordFailure(rateKey);
      sendJson(res, 401, { error: 'Invalid email or password.' });
      return;
    }

    await clearFailures(rateKey);
    const token = createSessionToken(Number(admin.id), admin.email);
    setSessionCookie(res, token);

    sendJson(res, 200, {
      ok: true,
      admin: {
        id: Number(admin.id),
        email: admin.email,
      },
    });
  } catch (error) {
    handleApiError(res, error);
  }
}
