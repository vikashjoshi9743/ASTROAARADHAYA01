import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, sendJson } from '../_lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (!allowMethods(req, res, ['GET'])) return;

  try {
    const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
    if (scope === 'admin') {
      const session = requireAdmin(req, res);
      if (!session) return;
    }

    const whereClause = scope === 'admin' ? '' : 'WHERE is_active = TRUE';
    const categories = await queryRows<Record<string, unknown>[]>(
      `SELECT id, title, short_tab AS "shortTab", tagline, description, photo,
              photo_alt AS "photoAlt", ideal_for AS "idealFor",
              booking_service_id AS "bookingServiceId", sort_order, is_active,
              created_at, updated_at
       FROM service_categories ${whereClause}
       ORDER BY sort_order ASC, id ASC`
    );

    const services = await queryRows<Record<string, unknown>[]>(
      `SELECT id, category_id, title, summary, chart_focus AS "chartFocus", photo,
              booking_service_id AS "bookingServiceId", sort_order, is_active,
              created_at, updated_at
       FROM services ${whereClause}
       ORDER BY sort_order ASC, id ASC`
    );

    const byCat = new Map<string, Record<string, unknown>[]>();
    for (const s of services) {
      const cid = String(s.category_id);
      const list = byCat.get(cid) ?? [];
      list.push(s);
      byCat.set(cid, list);
    }

    const combined = categories.map((c) => ({
      ...c,
      services: byCat.get(String(c.id)) ?? [],
    }));

    sendJson(
      res,
      200,
      { categories: combined, totalCategories: combined.length, totalServices: services.length },
      scope === 'admin' ? undefined : 'public, s-maxage=60, stale-while-revalidate=300'
    );
  } catch (err) {
    handleApiError(res, err);
  }
}

