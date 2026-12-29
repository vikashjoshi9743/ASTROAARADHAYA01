import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

interface BannerRow {
  key: string;
  payload: unknown;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['GET', 'PUT'])) return;

  try {
    if (req.method === 'GET') {
      const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
      if (scope === 'admin') {
        const session = requireAdmin(req, res);
        if (!session) return;
      }

      const rows = await queryRows<BannerRow[]>(`SELECT key, payload FROM site_banners`);
      const map: Record<string, unknown> = {};
      for (const r of rows) {
        map[r.key] = r.payload;
      }

      if (!map.homeHero || !map.pageBanners || !map.homeSlides) {
        sendJson(res, 200, { homeHero: null, pageBanners: [], homeSlides: [] });
        return;
      }

      sendJson(
        res,
        200,
        map,
        scope === 'admin' ? undefined : 'public, s-maxage=60, stale-while-revalidate=300'
      );
      return;
    }

    const session = requireAdmin(req, res);
    if (!session) return;

    const body = parseJsonBody(req) as Record<string, unknown>;
    if (!body || typeof body !== 'object') {
      sendJson(res, 400, { error: 'Invalid banners payload.' });
      return;
    }

    for (const [key, value] of Object.entries(body)) {
      if (['homeHero', 'announcementStrip', 'pageBanners', 'homeSlides'].includes(key)) {
        await executeStatement(
          `INSERT INTO site_banners (key, payload, updated_at)
           VALUES (?, ?::jsonb, NOW())
           ON CONFLICT (key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
          [key, JSON.stringify(value)]
        );
      }
    }

    sendJson(res, 200, { ok: true });
  } catch (err) {
    handleApiError(res, err);
  }
}

