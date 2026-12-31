import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdminAsync } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import {
  allowMethods,
  handleApiError,
  parseJsonBody,
  requireSameOrigin,
  sendJson,
} from '../_lib/http.js';
import { guidePatchSchema, guideUpsertSchema } from '../_lib/validation.js';

function mapGuideRow(r: Record<string, unknown>) {
  const isPublished = Boolean(r.isPublished ?? r.is_published ?? true);
  const slug = String(r.slug ?? r.id ?? '');
  return {
    id: String(r.id),
    slug,
    path: `/guides/${slug}`,
    title: r.title ?? { en: '', hi: '' },
    summary: r.summary ?? { en: '', hi: '' },
    content: r.content ?? { en: '', hi: '' },
    imageUrl: typeof (r.imageUrl ?? r.image_url) === 'string' ? String(r.imageUrl ?? r.image_url) : '',
    isPublished,
    is_published: isPublished,
    updatedAt: r.updatedAt ?? r.updated_at,
    updated_at: r.updatedAt ?? r.updated_at,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  const pathname = new URL(req.url || '/api/guides', 'http://localhost').pathname.replace(/\/+$/, '');
  const slugOrId = pathname.startsWith('/api/guides/')
    ? decodeURIComponent(pathname.slice('/api/guides/'.length))
    : '';

  try {
    if (slugOrId) {
      if (!allowMethods(req, res, ['PUT', 'PATCH', 'DELETE'])) return;
      if (!requireSameOrigin(req, res)) return;
      const session = await requireAdminAsync(req, res);
      if (!session) return;

      if (method === 'DELETE') {
        const result = await executeStatement(
          `DELETE FROM guides WHERE slug = ? OR id = ?`,
          [slugOrId, slugOrId]
        );
        if (result.affectedRows === 0) {
          sendJson(res, 404, { error: 'Guide not found.' });
          return;
        }
        sendJson(res, 200, { ok: true, id: slugOrId });
        return;
      }

      if (method === 'PUT') {
        const body = guideUpsertSchema.parse(parseJsonBody(req));
        const nextSlug = (body.slug || slugOrId)
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-');
        const nextPublished =
          typeof body.is_published === 'boolean'
            ? body.is_published
            : typeof body.isPublished === 'boolean'
              ? body.isPublished
              : true;

        const upd = await executeStatement(
          `UPDATE guides
           SET slug = ?,
               title = ?::jsonb,
               summary = ?::jsonb,
               content = ?::jsonb,
               image_url = ?,
               is_published = ?,
               updated_at = NOW()
           WHERE slug = ? OR id = ?`,
          [
            nextSlug,
            JSON.stringify(body.title),
            JSON.stringify(body.summary),
            JSON.stringify(body.content),
            body.imageUrl || body.image_url || '',
            nextPublished,
            slugOrId,
            slugOrId,
          ]
        );
        if (upd.affectedRows === 0) {
          sendJson(res, 404, { error: 'Guide not found.' });
          return;
        }

        const rows = await queryRows<Record<string, unknown>[]>(
          `SELECT id, slug, title, summary, content, image_url AS "imageUrl",
                  is_published AS "isPublished", updated_at AS "updatedAt"
           FROM guides WHERE slug = ? OR id = ? LIMIT 1`,
          [nextSlug, slugOrId]
        );
        sendJson(res, 200, { ok: true, guide: mapGuideRow(rows[0]) });
        return;
      }

      // PATCH publish toggle
      const body = guidePatchSchema.parse(parseJsonBody(req));
      const nextPub =
        typeof body.is_published === 'boolean'
          ? body.is_published
          : typeof body.isPublished === 'boolean'
            ? body.isPublished
            : null;
      await executeStatement(
        `UPDATE guides SET is_published = COALESCE(?, is_published), updated_at = NOW()
         WHERE slug = ? OR id = ?`,
        [nextPub, slugOrId, slugOrId]
      );
      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, slug, title, summary, content, image_url AS "imageUrl",
                is_published AS "isPublished", updated_at AS "updatedAt"
         FROM guides WHERE slug = ? OR id = ? LIMIT 1`,
        [slugOrId, slugOrId]
      );
      if (rows.length === 0) {
        sendJson(res, 404, { error: 'Guide not found.' });
        return;
      }
      sendJson(res, 200, { ok: true, id: slugOrId, guide: mapGuideRow(rows[0]) });
      return;
    }

    if (!allowMethods(req, res, ['GET', 'POST'])) return;

    if (method === 'GET') {
      const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
      if (scope === 'admin') {
        const session = await requireAdminAsync(req, res);
        if (!session) return;
      }

      const where = scope === 'admin' ? '' : 'WHERE is_published = TRUE';
      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, slug, title, summary, content, image_url AS "imageUrl",
                is_published AS "isPublished", updated_at AS "updatedAt"
         FROM guides ${where} ORDER BY updated_at DESC`
      );
      sendJson(
        res,
        200,
        { guides: rows.map(mapGuideRow) },
        scope === 'admin' ? undefined : 'no-store, max-age=0'
      );
      return;
    }

    if (!requireSameOrigin(req, res)) return;
    const session = await requireAdminAsync(req, res);
    if (!session) return;

    const body = guideUpsertSchema.parse(parseJsonBody(req));
    const newId = `guide-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const slug = (body.slug || newId).trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const isPublished =
      typeof body.is_published === 'boolean'
        ? body.is_published
        : body.isPublished !== false;

    await executeStatement(
      `INSERT INTO guides (id, slug, title, summary, content, image_url, is_published)
       VALUES (?, ?, ?::jsonb, ?::jsonb, ?::jsonb, ?, ?)`,
      [
        newId,
        slug,
        JSON.stringify(body.title),
        JSON.stringify(body.summary),
        JSON.stringify(body.content),
        body.imageUrl || body.image_url || '',
        isPublished,
      ]
    );
    const rows = await queryRows<Record<string, unknown>[]>(
      `SELECT id, slug, title, summary, content, image_url AS "imageUrl",
              is_published AS "isPublished", updated_at AS "updatedAt"
       FROM guides WHERE id = ? LIMIT 1`,
      [newId]
    );
    sendJson(res, 201, { ok: true, id: newId, slug, guide: mapGuideRow(rows[0]) });
  } catch (err) {
    handleApiError(res, err);
  }
}
