import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  clearSessionCookie,
  getRawSessionToken,
  requireAdminAsync,
  revokeSessionToken,
  verifySessionToken,
} from '../_lib/auth.js';
import { allowMethods, requireSameOrigin, sendJson } from '../_lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const pathname = new URL(req.url || '/api/auth', 'http://localhost').pathname.replace(/\/+$/, '');

  if (pathname === '/api/auth/logout') {
    if (!allowMethods(req, res, ['POST'])) return;
    if (!requireSameOrigin(req, res)) return;
    const rawToken = getRawSessionToken(req);
    const session = verifySessionToken(rawToken);
    if (rawToken && session) {
      await revokeSessionToken(rawToken, session.exp).catch(() => {});
    }
    clearSessionCookie(res);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname === '/api/auth/me') {
    if (!allowMethods(req, res, ['GET'])) return;
    const session = await requireAdminAsync(req, res);
    if (!session) return;

    sendJson(res, 200, {
      authenticated: true,
      admin: {
        id: session.sub,
        email: session.email,
      },
    });
    return;
  }

  sendJson(res, 404, { error: 'Auth endpoint not found.' });
}
