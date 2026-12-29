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

      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, name, city, country, language, rating, topic, comment,
                is_approved AS "isApproved", created_at AS "createdAt"
         FROM reviews ORDER BY created_at DESC`
      );
      sendJson(res, 200, { reviews: rows });
      return;
    }

    const rows = await queryRows<Record<string, unknown>[]>(
      `SELECT id, name, city, country, language, rating, topic, comment,
              is_approved AS "isApproved", created_at AS "createdAt"
       FROM reviews WHERE is_approved = TRUE ORDER BY created_at DESC`
    );
    sendJson(res, 200, { reviews: rows }, 'public, s-maxage=60, stale-while-revalidate=300');
  } catch (err) {
    handleApiError(res, err);
  }
}

