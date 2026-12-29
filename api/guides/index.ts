import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import { allowMethods, handleApiError, parseJsonBody, sendJson } from '../_lib/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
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
    const id = `guide-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const slug = String(body.slug || id).trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-');

    await executeStatement(
      `INSERT INTO guides (id, slug, title, summary, content, image_url, is_published)
       VALUES (?, ?, ?::jsonb, ?::jsonb, ?::jsonb, ?, ?)`,
      [
        id,
        slug,
        JSON.stringify(body.title || { en: '', hi: '' }),
        JSON.stringify(body.summary || { en: '', hi: '' }),
        JSON.stringify(body.content || { en: '', hi: '' }),
        String(body.imageUrl || ''),
        body.isPublished !== false,
      ]
    );
    sendJson(res, 201, { ok: true, id, slug });
  } catch (err) {
    handleApiError(res, err);
  }
}

