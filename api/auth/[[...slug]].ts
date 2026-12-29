import type { VercelRequest, VercelResponse } from '@vercel/node';
import { clearSessionCookie, requireAdmin } from '../_lib/auth.js';
import { allowMethods, sendJson } from '../_lib/http.js';

export default function handler(req: VercelRequest, res: VercelResponse): void {
  const pathname = new URL(req.url || '/api/auth', 'http://localhost').pathname.replace(/\/+$/, '');

  if (pathname === '/api/auth/logout') {
    if (!allowMethods(req, res, ['POST'])) return;
    clearSessionCookie(res);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (pathname === '/api/auth/me') {
    if (!allowMethods(req, res, ['GET'])) return;
    const session = requireAdmin(req, res);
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
