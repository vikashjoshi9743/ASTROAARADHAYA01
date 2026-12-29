import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

const reviewSubmitSchema = z.object({
  name: z.string().trim().min(2).max(100),
  city: z.string().trim().max(100).optional().default(''),
  country: z.string().trim().max(100).optional().default(''),
  language: z.enum(['en', 'hi']).optional().default('en'),
  rating: z.number().int().min(1).max(5).default(5),
  topic: z.string().trim().max(160).optional().default(''),
  comment: z.string().trim().min(5).max(1500),
});

const reviewPatchSchema = z.object({
  isApproved: z.boolean(),
});

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const pathname = new URL(req.url || '/api/reviews', 'http://localhost').pathname.replace(/\/+$/, '');
  const sub = pathname.startsWith('/api/reviews/') ? decodeURIComponent(pathname.slice('/api/reviews/'.length)) : '';

  if (sub === 'submit') {
    if (!allowMethods(req, res, ['POST'])) return;
    try {
      const input = reviewSubmitSchema.parse(parseJsonBody(req));
      const id = `rev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      await executeStatement(
        `INSERT INTO reviews (id, name, city, country, language, rating, topic, comment, is_approved)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, FALSE)`,
        [id, input.name, input.city, input.country, input.language, input.rating, input.topic, input.comment]
      );
      sendJson(res, 201, {
        pendingApproval: true,
        review: { id, ...input, isApproved: false, createdAt: new Date().toISOString() },
      });
    } catch (err) {
      handleApiError(res, err);
    }
    return;
  }

  if (sub) {
    if (!allowMethods(req, res, ['PATCH', 'DELETE'])) return;
    const session = requireAdmin(req, res);
    if (!session) return;

    try {
      if (req.method === 'DELETE') {
        const result = await executeStatement(`DELETE FROM reviews WHERE id = ?`, [sub]);
        if (result.affectedRows === 0) {
          sendJson(res, 404, { error: 'Review not found.' });
          return;
        }
        sendJson(res, 200, { ok: true, id: sub });
        return;
      }

      const input = reviewPatchSchema.parse(parseJsonBody(req));
      const result = await executeStatement(
        `UPDATE reviews SET is_approved = ?, updated_at = NOW() WHERE id = ?`,
        [input.isApproved, sub]
      );
      if (result.affectedRows === 0) {
        sendJson(res, 404, { error: 'Review not found.' });
        return;
      }
      sendJson(res, 200, { ok: true, id: sub, isApproved: input.isApproved });
    } catch (err) {
      handleApiError(res, err);
    }
    return;
  }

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

