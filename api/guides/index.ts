import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const pathname = new URL(req.url || '/api/guides', 'http://localhost').pathname.replace(/\/+$/, '');
  const id = pathname.startsWith('/api/guides/') ? decodeURIComponent(pathname.slice('/api/guides/'.length)) : '';

  if (id) {
    if (!allowMethods(req, res, ['PATCH', 'DELETE'])) return;
    const session = requireAdmin(req, res);
    if (!session) return;

    try {
      if (req.method === 'DELETE') {
        const result = await executeStatement(`DELETE FROM guides WHERE id = ?`, [id]);
        if (result.affectedRows === 0) {
          sendJson(res, 404, { error: 'Guide not found.' });
          return;
        }
        sendJson(res, 200, { ok: true, id });
        return;
      }

      const body = parseJsonBody(req) as Record<string, unknown>;
      await executeStatement(
        `UPDATE guides SET is_published = COALESCE(?, is_published), updated_at = NOW() WHERE id = ?`,
        [typeof body.isPublished === 'boolean' ? body.isPublished : null, id]
      );
      sendJson(res, 200, { ok: true, id });
    } catch (err) {
      handleApiError(res, err);
    }
    return;
  }

  if (!allowMethods(req, res, ['GET', 'POST'])) return;
  try {
    if (req.method === 'GET') {
      const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
      if (scope === 'admin') {
        const session = requireAdmin(req, res);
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
        { guides: rows },
        scope === 'admin' ? undefined : 'public, s-maxage=60, stale-while-revalidate=300'
      );
      return;
    }

    const session = requireAdmin(req, res);
    if (!session) return;

    const body = parseJsonBody(req) as Record<string, unknown>;
    const newId = `guide-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const slug = String(body.slug || newId).trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');

    await executeStatement(
      `INSERT INTO guides (id, slug, title, summary, content, image_url, is_published)
       VALUES (?, ?, ?::jsonb, ?::jsonb, ?::jsonb, ?, ?)`,
      [
        newId,
        slug,
        JSON.stringify(body.title || { en: '', hi: '' }),
        JSON.stringify(body.summary || { en: '', hi: '' }),
        JSON.stringify(body.content || { en: '', hi: '' }),
        String(body.imageUrl || ''),
        body.isPublished !== false,
      ]
    );
    sendJson(res, 201, { ok: true, id: newId, slug });
  } catch (err) {
    handleApiError(res, err);
  }
}

