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
  rating: z.number().int().min(1).max(5).nullable().optional().default(5),
  topic: z.string().trim().max(160).optional().default(''),
  comment: z.string().trim().min(5).max(1500),
});

function mapReviewRow(r: Record<string, unknown>) {
  const approved = Boolean(r.isApproved ?? r.is_approved ?? false);
  return {
    id: String(r.id),
    name: String(r.name ?? ''),
    city: String(r.city ?? ''),
    country: String(r.country ?? ''),
    language: String(r.language ?? 'en'),
    rating: r.rating === null || r.rating === undefined ? null : Number(r.rating),
    topic: String(r.topic ?? ''),
    comment: String(r.comment ?? ''),
    isApproved: approved,
    is_published: approved,
    createdAt: r.createdAt ?? r.created_at,
    created_at: r.createdAt ?? r.created_at,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  const pathname = new URL(req.url || '/api/reviews', 'http://localhost').pathname.replace(/\/+$/, '');
  const sub = pathname.startsWith('/api/reviews/')
    ? decodeURIComponent(pathname.slice('/api/reviews/'.length))
    : '';

  // Public review submission (always starts pending approval)
  if (sub === 'submit') {
    if (!allowMethods(req, res, ['POST'])) return;
    try {
      const input = reviewSubmitSchema.parse(parseJsonBody(req));
      const id = `rev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      await executeStatement(
        `INSERT INTO reviews (id, name, city, country, language, rating, topic, comment, is_approved)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, FALSE)`,
        [
          id,
          input.name,
          input.city,
          input.country,
          input.language,
          input.rating ?? 5,
          input.topic,
          input.comment,
        ]
      );
      sendJson(res, 201, {
        pendingApproval: true,
        review: mapReviewRow({ id, ...input, is_approved: false, created_at: new Date().toISOString() }),
      });
    } catch (err) {
      handleApiError(res, err);
    }
    return;
  }

  // Admin PUT / PATCH / DELETE /api/reviews/:id
  if (sub) {
    if (!allowMethods(req, res, ['PUT', 'PATCH', 'DELETE'])) return;
    const session = requireAdmin(req, res);
    if (!session) return;

    try {
      if (method === 'DELETE') {
        const result = await executeStatement(`DELETE FROM reviews WHERE id = ?`, [sub]);
        if (result.affectedRows === 0) {
          sendJson(res, 404, { error: 'Review not found.' });
          return;
        }
        sendJson(res, 200, { ok: true, id: sub });
        return;
      }

      const body = (parseJsonBody(req) ?? {}) as Record<string, unknown>;

      if (method === 'PUT') {
        const input = reviewSubmitSchema.parse(body);
        const approved =
          typeof body.is_published === 'boolean'
            ? body.is_published
            : typeof body.isApproved === 'boolean'
              ? body.isApproved
              : true;

        const result = await executeStatement(
          `UPDATE reviews
           SET name = ?, city = ?, country = ?, language = ?, rating = ?,
               topic = ?, comment = ?, is_approved = ?, updated_at = NOW()
           WHERE id = ?`,
          [
            input.name,
            input.city,
            input.country,
            input.language,
            input.rating ?? 5,
            input.topic,
            input.comment,
            approved,
            sub,
          ]
        );
        if (result.affectedRows === 0) {
          sendJson(res, 404, { error: 'Review not found.' });
          return;
        }
      } else {
        const nextApproved =
          typeof body.is_published === 'boolean'
            ? body.is_published
            : typeof body.isApproved === 'boolean'
              ? body.isApproved
              : null;
        if (nextApproved !== null) {
          const result = await executeStatement(
            `UPDATE reviews SET is_approved = ?, updated_at = NOW() WHERE id = ?`,
            [nextApproved, sub]
          );
          if (result.affectedRows === 0) {
            sendJson(res, 404, { error: 'Review not found.' });
            return;
          }
        }
      }

      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, name, city, country, language, rating, topic, comment,
                is_approved AS "isApproved", created_at AS "createdAt"
         FROM reviews WHERE id = ? LIMIT 1`,
        [sub]
      );
      if (rows.length === 0) {
        sendJson(res, 404, { error: 'Review not found.' });
        return;
      }
      const mapped = mapReviewRow(rows[0]);
      sendJson(res, 200, { ok: true, id: sub, isApproved: mapped.isApproved, review: mapped });
    } catch (err) {
      handleApiError(res, err);
    }
    return;
  }

  // GET /api/reviews or Admin POST /api/reviews
  if (!allowMethods(req, res, ['GET', 'POST'])) return;
  try {
    if (method === 'POST') {
      const session = requireAdmin(req, res);
      if (!session) return;

      const body = (parseJsonBody(req) ?? {}) as Record<string, unknown>;
      const input = reviewSubmitSchema.parse(body);
      const approved =
        typeof body.is_published === 'boolean'
          ? body.is_published
          : body.isApproved !== false;
      const id = `rev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;

      await executeStatement(
        `INSERT INTO reviews (id, name, city, country, language, rating, topic, comment, is_approved)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          input.name,
          input.city,
          input.country,
          input.language,
          input.rating ?? 5,
          input.topic,
          input.comment,
          approved,
        ]
      );
      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, name, city, country, language, rating, topic, comment,
                is_approved AS "isApproved", created_at AS "createdAt"
         FROM reviews WHERE id = ? LIMIT 1`,
        [id]
      );
      sendJson(res, 201, { review: mapReviewRow(rows[0]) });
      return;
    }

    const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
    if (scope === 'admin') {
      const session = requireAdmin(req, res);
      if (!session) return;

      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, name, city, country, language, rating, topic, comment,
                is_approved AS "isApproved", created_at AS "createdAt"
         FROM reviews ORDER BY created_at DESC`
      );
      sendJson(res, 200, { reviews: rows.map(mapReviewRow) });
      return;
    }

    const rows = await queryRows<Record<string, unknown>[]>(
      `SELECT id, name, city, country, language, rating, topic, comment,
              is_approved AS "isApproved", created_at AS "createdAt"
       FROM reviews WHERE is_approved = TRUE ORDER BY created_at DESC`
    );
    sendJson(
      res,
      200,
      { reviews: rows.map(mapReviewRow) },
      'public, s-maxage=60, stale-while-revalidate=300'
    );
  } catch (err) {
    handleApiError(res, err);
  }
}
