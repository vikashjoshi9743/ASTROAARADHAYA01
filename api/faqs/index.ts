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
import { faqPatchSchema, faqUpsertSchema } from '../_lib/validation.js';

function mapFaqRow(r: Record<string, unknown>) {
  const isActive = Boolean(r.isPublished ?? r.is_published ?? true);
  return {
    id: String(r.id),
    faqType: String(r.faqType ?? r.faq_type ?? 'service'),
    category: String(r.category ?? 'general'),
    question: r.question ?? { en: '', hi: '' },
    answer: r.answer ?? { en: '', hi: '' },
    sortOrder: Number(r.sortOrder ?? r.sort_order ?? 0),
    sort_order: Number(r.sortOrder ?? r.sort_order ?? 0),
    isPublished: isActive,
    is_active: isActive,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  const pathname = new URL(req.url || '/api/faqs', 'http://localhost').pathname.replace(/\/+$/, '');
  const sub = pathname.startsWith('/api/faqs/')
    ? pathname.slice('/api/faqs/'.length)
    : '';

  try {
    // 1. GET /api/faqs (public or admin)
    if (!sub && method === 'GET') {
      const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
      if (scope === 'admin') {
        const session = await requireAdminAsync(req, res);
        if (!session) return;
      }

      const where = scope === 'admin' ? '' : 'WHERE is_published = TRUE';
      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, faq_type AS "faqType", category, question, answer,
                sort_order AS "sortOrder", is_published AS "isPublished"
         FROM faqs ${where} ORDER BY sort_order ASC, id ASC`
      );

      const mapped = rows.map(mapFaqRow);
      const serviceFaqs = mapped.filter((r) => r.faqType === 'service');
      const categorizedFaqs = mapped.filter((r) => r.faqType !== 'service');

      sendJson(
        res,
        200,
        { serviceFaqs, categorizedFaqs },
        scope === 'admin' ? undefined : 'no-store, max-age=0'
      );
      return;
    }

    // All mutations require same-origin CSRF check + active admin session
    if (!requireSameOrigin(req, res)) return;
    const session = await requireAdminAsync(req, res);
    if (!session) return;

    // 2. POST /api/faqs or /api/faqs/service or /api/faqs/categorized
    if ((!sub || sub === 'service' || sub === 'categorized') && method === 'POST') {
      const body = faqUpsertSchema.parse(parseJsonBody(req));
      const faqType =
        sub === 'service'
          ? 'service'
          : sub === 'categorized'
            ? 'categorized'
            : body.faqType ?? 'service';
      const newId = `faq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const isActive =
        typeof body.is_active === 'boolean'
          ? body.is_active
          : body.isPublished !== false;
      const sortOrder = body.sort_order ?? body.sortOrder ?? 0;

      await executeStatement(
        `INSERT INTO faqs (id, faq_type, category, question, answer, sort_order, is_published)
         VALUES (?, ?, ?, ?::jsonb, ?::jsonb, ?, ?)`,
        [
          newId,
          faqType,
          body.category || (faqType === 'service' ? 'service' : 'general'),
          JSON.stringify(body.question),
          JSON.stringify(body.answer),
          sortOrder,
          isActive,
        ]
      );

      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, faq_type AS "faqType", category, question, answer,
                sort_order AS "sortOrder", is_published AS "isPublished"
         FROM faqs WHERE id = ? LIMIT 1`,
        [newId]
      );
      sendJson(res, 201, { ok: true, id: newId, faq: mapFaqRow(rows[0]) });
      return;
    }

    // 3. PUT / PATCH / DELETE /api/faqs/service/:id or /api/faqs/categorized/:id or /api/faqs/:id
    let targetId = '';
    if (sub.startsWith('service/')) {
      targetId = decodeURIComponent(sub.slice('service/'.length));
    } else if (sub.startsWith('categorized/')) {
      targetId = decodeURIComponent(sub.slice('categorized/'.length));
    } else if (sub) {
      targetId = decodeURIComponent(sub);
    }

    if (targetId) {
      if (!allowMethods(req, res, ['PUT', 'PATCH', 'DELETE'])) return;

      if (method === 'DELETE') {
        const result = await executeStatement(`DELETE FROM faqs WHERE id = ?`, [targetId]);
        if (result.affectedRows === 0) {
          sendJson(res, 404, { error: 'FAQ not found.' });
          return;
        }
        sendJson(res, 200, { ok: true, id: targetId });
        return;
      }

      if (method === 'PUT') {
        const body = faqUpsertSchema.parse(parseJsonBody(req));
        const isActive =
          typeof body.is_active === 'boolean'
            ? body.is_active
            : typeof body.isPublished === 'boolean'
              ? body.isPublished
              : true;
        const sortOrder = body.sort_order ?? body.sortOrder ?? 0;

        const upd = await executeStatement(
          `UPDATE faqs
           SET category = COALESCE(?, category),
               question = ?::jsonb,
               answer = ?::jsonb,
               sort_order = ?,
               is_published = ?,
               updated_at = NOW()
           WHERE id = ?`,
          [
            body.category && body.category.length > 0 ? body.category : null,
            JSON.stringify(body.question),
            JSON.stringify(body.answer),
            sortOrder,
            isActive,
            targetId,
          ]
        );
        if (upd.affectedRows === 0) {
          sendJson(res, 404, { error: 'FAQ not found.' });
          return;
        }
      } else {
        const body = faqPatchSchema.parse(parseJsonBody(req));
        const nextActive =
          typeof body.is_active === 'boolean'
            ? body.is_active
            : typeof body.isPublished === 'boolean'
              ? body.isPublished
              : null;
        await executeStatement(
          `UPDATE faqs SET is_published = COALESCE(?, is_published), updated_at = NOW() WHERE id = ?`,
          [nextActive, targetId]
        );
      }

      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, faq_type AS "faqType", category, question, answer,
                sort_order AS "sortOrder", is_published AS "isPublished"
         FROM faqs WHERE id = ? LIMIT 1`,
        [targetId]
      );
      if (rows.length === 0) {
        sendJson(res, 404, { error: 'FAQ not found.' });
        return;
      }
      sendJson(res, 200, { ok: true, id: targetId, faq: mapFaqRow(rows[0]) });
      return;
    }

    sendJson(res, 405, { error: 'Method not allowed.' });
  } catch (err) {
    handleApiError(res, err);
  }
}
