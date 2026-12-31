import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdminAsync } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import {
  allowMethods,
  checkPublicRateLimit,
  handleApiError,
  parseJsonBody,
  requireSameOrigin,
  sendJson,
} from '../_lib/http.js';

const reviewSubmitSchema = z.object({
  name: z.string().trim().min(2).max(100),
  city: z.string().trim().max(100).optional().default(''),
  country: z.string().trim().max(100).optional().default(''),
  language: z.enum(['en', 'hi', 'pa']).optional().default('en'),
  rating: z.number().int().min(1).max(5).nullable().optional().default(5),
  topic: z.string().trim().max(160).optional().default(''),
  comment: z.string().trim().min(5).max(1500),
  // Optional honeypot field for bot detection (must stay empty).
  website: z.string().optional().default(''),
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
    if (!requireSameOrigin(req, res)) return;
    try {
      const allowed = await checkPublicRateLimit(req, res, 'review_submit', 5, 15 * 60 * 1000);
      if (!allowed) return;
      const input = reviewSubmitSchema.parse(parseJsonBody(req));
      if (input.website && input.website.trim().length > 0) {
        sendJson(res, 400, { error: 'Invalid submission.' });
        return;
      }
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
    if (!requireSameOrigin(req, res)) return;
    const session = await requireAdminAsync(req, res);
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
      if (!requireSameOrigin(req, res)) return;
      const session = await requireAdminAsync(req, res);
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
      const session = await requireAdminAsync(req, res);
      if (!session) return;

      const rawLimit = Number(Array.isArray(req.query.limit) ? req.query.limit[0] : req.query.limit);
      const rawOffset = Number(Array.isArray(req.query.offset) ? req.query.offset[0] : req.query.offset);
      const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(500, Math.floor(rawLimit)) : 100;
      const offset = Number.isFinite(rawOffset) && rawOffset >= 0 ? Math.floor(rawOffset) : 0;

      const [rows, countRows] = await Promise.all([
        queryRows<Record<string, unknown>[]>(
          `SELECT id, name, city, country, language, rating, topic, comment,
                  is_approved AS "isApproved", created_at AS "createdAt"
           FROM reviews ORDER BY created_at DESC LIMIT ? OFFSET ?`,
          [limit, offset]
        ),
        queryRows<{ total: string | number }[]>(`SELECT COUNT(*)::int AS total FROM reviews`),
      ]);
      const total = Number(countRows[0]?.total ?? rows.length);
      sendJson(res, 200, { reviews: rows.map(mapReviewRow), total, limit, offset });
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
      'no-store, max-age=0'
    );
  } catch (err) {
    handleApiError(res, err);
  }
}
