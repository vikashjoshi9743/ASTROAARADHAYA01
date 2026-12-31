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
import {
  serviceActivePatchSchema,
  serviceCategoryUpsertSchema,
  serviceItemUpsertSchema,
} from '../_lib/validation.js';

function getSubPath(req: VercelRequest): string {
  const pathname = new URL(req.url || '/api/services', 'http://localhost').pathname.replace(/\/+$/, '');
  return pathname.startsWith('/api/services/')
    ? pathname.slice('/api/services/'.length)
    : '';
}

function slugifyId(raw: string, prefix: string): string {
  const base = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || `${prefix}-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
}

function toBilingual(val: unknown): { en: string; hi: string } {
  if (val && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    return {
      en: typeof obj.en === 'string' ? obj.en.trim() : '',
      hi: typeof obj.hi === 'string' ? obj.hi.trim() : '',
    };
  }
  return { en: '', hi: '' };
}

function mapCategoryRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    title: toBilingual(row.title),
    shortTab: toBilingual(row.shortTab ?? row.short_tab),
    tagline: toBilingual(row.tagline),
    description: toBilingual(row.description),
    photo: typeof row.photo === 'string' ? row.photo : '',
    photoAlt: toBilingual(row.photoAlt ?? row.photo_alt),
    idealFor: toBilingual(row.idealFor ?? row.ideal_for),
    bookingServiceId: String(row.bookingServiceId ?? row.booking_service_id ?? ''),
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(row.is_active ?? true),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapServiceRow(row: Record<string, unknown>) {
  return {
    id: String(row.id),
    category_id: String(row.category_id ?? row.categoryId ?? ''),
    title: toBilingual(row.title),
    summary: toBilingual(row.summary),
    chartFocus: toBilingual(row.chartFocus ?? row.chart_focus),
    photo: typeof row.photo === 'string' ? row.photo : '',
    bookingServiceId: String(row.bookingServiceId ?? row.booking_service_id ?? ''),
    sort_order: Number(row.sort_order ?? 0),
    is_active: Boolean(row.is_active ?? true),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  const sub = getSubPath(req);

  try {
    // 1. Base GET /api/services (public or admin)
    if (!sub) {
      if (!allowMethods(req, res, ['GET'])) return;

      const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
      if (scope === 'admin') {
        const session = await requireAdminAsync(req, res);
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

      const byCat = new Map<string, ReturnType<typeof mapServiceRow>[]>();
      for (const s of services) {
        const mapped = mapServiceRow(s);
        const list = byCat.get(mapped.category_id) ?? [];
        list.push(mapped);
        byCat.set(mapped.category_id, list);
      }

      const combined = categories.map((c) => {
        const mapped = mapCategoryRow(c);
        return {
          ...mapped,
          services: byCat.get(mapped.id) ?? [],
        };
      });

      sendJson(
        res,
        200,
        { categories: combined, totalCategories: combined.length, totalServices: services.length },
        scope === 'admin' ? undefined : 'no-store, max-age=0'
      );
      return;
    }

    // All mutations require admin authentication
    if (!requireSameOrigin(req, res)) return;
    const session = await requireAdminAsync(req, res);
    if (!session) return;

    // 2. POST /api/services/categories
    if (sub === 'categories') {
      if (!allowMethods(req, res, ['POST'])) return;
      const body = serviceCategoryUpsertSchema.parse(parseJsonBody(req));
      const title = body.title;
      const id = body.id ? slugifyId(body.id, 'cat') : slugifyId(title.en, 'cat');

      await executeStatement(
        `INSERT INTO service_categories (
          id, title, short_tab, tagline, description, photo, photo_alt, ideal_for,
          booking_service_id, sort_order, is_active
        ) VALUES (?, ?::jsonb, ?::jsonb, ?::jsonb, ?::jsonb, ?, ?::jsonb, ?::jsonb, ?, ?, ?)`,
        [
          id,
          JSON.stringify(title),
          JSON.stringify(body.shortTab ?? body.short_tab ?? title),
          JSON.stringify(body.tagline ?? { en: '', hi: '' }),
          JSON.stringify(body.description ?? { en: '', hi: '' }),
          body.photo,
          JSON.stringify(body.photoAlt ?? body.photo_alt ?? title),
          JSON.stringify(body.idealFor ?? body.ideal_for ?? { en: '', hi: '' }),
          body.bookingServiceId || body.booking_service_id || id,
          body.sort_order,
          body.is_active,
        ]
      );

      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, title, short_tab AS "shortTab", tagline, description, photo,
                photo_alt AS "photoAlt", ideal_for AS "idealFor",
                booking_service_id AS "bookingServiceId", sort_order, is_active,
                created_at, updated_at
         FROM service_categories WHERE id = ? LIMIT 1`,
        [id]
      );
      sendJson(res, 201, { category: { ...mapCategoryRow(rows[0]), services: [] } });
      return;
    }

    // 3. PUT / PATCH / DELETE /api/services/categories/:id
    if (sub.startsWith('categories/')) {
      if (!allowMethods(req, res, ['PUT', 'PATCH', 'DELETE'])) return;
      const id = decodeURIComponent(sub.slice('categories/'.length));

      if (method === 'DELETE') {
        const cascade = String(req.query.cascade ?? '').toLowerCase() === 'true';
        const countRows = await queryRows<{ cnt: string | number }[]>(
          `SELECT COUNT(*) AS cnt FROM services WHERE category_id = ?`,
          [id]
        );
        const childCount = Number(countRows[0]?.cnt ?? 0);
        if (childCount > 0 && !cascade) {
          sendJson(res, 409, {
            error: `Category still has ${childCount} services inside. Confirm cascade delete to remove them together.`,
            conflictCount: childCount,
          });
          return;
        }
        const delRes = await executeStatement(`DELETE FROM service_categories WHERE id = ?`, [id]);
        if (delRes.affectedRows === 0) {
          sendJson(res, 404, { error: 'Category not found.' });
          return;
        }
        sendJson(res, 200, { ok: true, deletedServicesCount: cascade ? childCount : 0 });
        return;
      }

      if (method === 'PATCH') {
        const body = serviceActivePatchSchema.parse(parseJsonBody(req));
        const nextActive = body.is_active;
        const upd = await executeStatement(
          `UPDATE service_categories SET is_active = ?, updated_at = NOW() WHERE id = ?`,
          [nextActive, id]
        );
        if (upd.affectedRows === 0) {
          sendJson(res, 404, { error: 'Category not found.' });
          return;
        }
        const rows = await queryRows<Record<string, unknown>[]>(
          `SELECT id, title, short_tab AS "shortTab", tagline, description, photo,
                  photo_alt AS "photoAlt", ideal_for AS "idealFor",
                  booking_service_id AS "bookingServiceId", sort_order, is_active,
                  created_at, updated_at
           FROM service_categories WHERE id = ? LIMIT 1`,
          [id]
        );
        sendJson(res, 200, { category: mapCategoryRow(rows[0]) });
        return;
      }

      // PUT full update
      const body = serviceCategoryUpsertSchema.parse(parseJsonBody(req));
      const title = body.title;
      const upd = await executeStatement(
        `UPDATE service_categories
         SET title = ?::jsonb,
             short_tab = ?::jsonb,
             tagline = ?::jsonb,
             description = ?::jsonb,
             photo = ?,
             photo_alt = ?::jsonb,
             ideal_for = ?::jsonb,
             booking_service_id = ?,
             sort_order = ?,
             is_active = ?,
             updated_at = NOW()
         WHERE id = ?`,
        [
          JSON.stringify(title),
          JSON.stringify(body.shortTab ?? body.short_tab ?? title),
          JSON.stringify(body.tagline ?? { en: '', hi: '' }),
          JSON.stringify(body.description ?? { en: '', hi: '' }),
          body.photo,
          JSON.stringify(body.photoAlt ?? body.photo_alt ?? title),
          JSON.stringify(body.idealFor ?? body.ideal_for ?? { en: '', hi: '' }),
          body.bookingServiceId || body.booking_service_id || id,
          body.sort_order,
          body.is_active,
          id,
        ]
      );
      if (upd.affectedRows === 0) {
        sendJson(res, 404, { error: 'Category not found.' });
        return;
      }
      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, title, short_tab AS "shortTab", tagline, description, photo,
                photo_alt AS "photoAlt", ideal_for AS "idealFor",
                booking_service_id AS "bookingServiceId", sort_order, is_active,
                created_at, updated_at
         FROM service_categories WHERE id = ? LIMIT 1`,
        [id]
      );
      sendJson(res, 200, { category: mapCategoryRow(rows[0]) });
      return;
    }

    // 4. POST /api/services/items
    if (sub === 'items') {
      if (!allowMethods(req, res, ['POST'])) return;
      const body = serviceItemUpsertSchema.parse(parseJsonBody(req));
      const title = body.title;
      const categoryId = (body.category_id || body.categoryId || '').trim();
      const id = body.id ? slugifyId(body.id, 'srv') : slugifyId(title.en, 'srv');

      await executeStatement(
        `INSERT INTO services (
          id, category_id, title, summary, chart_focus, photo,
          booking_service_id, sort_order, is_active
        ) VALUES (?, ?, ?::jsonb, ?::jsonb, ?::jsonb, ?, ?, ?, ?)`,
        [
          id,
          categoryId,
          JSON.stringify(title),
          JSON.stringify(body.summary ?? { en: '', hi: '' }),
          JSON.stringify(body.chartFocus ?? body.chart_focus ?? { en: '', hi: '' }),
          body.photo,
          body.bookingServiceId || body.booking_service_id || categoryId,
          body.sort_order,
          body.is_active,
        ]
      );

      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, category_id, title, summary, chart_focus AS "chartFocus", photo,
                booking_service_id AS "bookingServiceId", sort_order, is_active,
                created_at, updated_at
         FROM services WHERE id = ? LIMIT 1`,
        [id]
      );
      sendJson(res, 201, { service: mapServiceRow(rows[0]) });
      return;
    }

    // 5. PUT / PATCH / DELETE /api/services/items/:id
    if (sub.startsWith('items/')) {
      if (!allowMethods(req, res, ['PUT', 'PATCH', 'DELETE'])) return;
      const id = decodeURIComponent(sub.slice('items/'.length));

      if (method === 'DELETE') {
        const delRes = await executeStatement(`DELETE FROM services WHERE id = ?`, [id]);
        if (delRes.affectedRows === 0) {
          sendJson(res, 404, { error: 'Service not found.' });
          return;
        }
        sendJson(res, 200, { ok: true, id });
        return;
      }

      if (method === 'PATCH') {
        const body = serviceActivePatchSchema.parse(parseJsonBody(req));
        const nextActive = body.is_active;
        const upd = await executeStatement(
          `UPDATE services SET is_active = ?, updated_at = NOW() WHERE id = ?`,
          [nextActive, id]
        );
        if (upd.affectedRows === 0) {
          sendJson(res, 404, { error: 'Service not found.' });
          return;
        }
        const rows = await queryRows<Record<string, unknown>[]>(
          `SELECT id, category_id, title, summary, chart_focus AS "chartFocus", photo,
                  booking_service_id AS "bookingServiceId", sort_order, is_active,
                  created_at, updated_at
           FROM services WHERE id = ? LIMIT 1`,
          [id]
        );
        sendJson(res, 200, { service: mapServiceRow(rows[0]) });
        return;
      }

      const body = serviceItemUpsertSchema.parse(parseJsonBody(req));
      const title = body.title;
      const categoryId = (body.category_id || body.categoryId || '').trim();
      const upd = await executeStatement(
        `UPDATE services
         SET category_id = ?,
             title = ?::jsonb,
             summary = ?::jsonb,
             chart_focus = ?::jsonb,
             photo = ?,
             booking_service_id = ?,
             sort_order = ?,
             is_active = ?,
             updated_at = NOW()
         WHERE id = ?`,
        [
          categoryId,
          JSON.stringify(title),
          JSON.stringify(body.summary ?? { en: '', hi: '' }),
          JSON.stringify(body.chartFocus ?? body.chart_focus ?? { en: '', hi: '' }),
          body.photo,
          body.bookingServiceId || body.booking_service_id || categoryId,
          body.sort_order,
          body.is_active,
          id,
        ]
      );
      if (upd.affectedRows === 0) {
        sendJson(res, 404, { error: 'Service not found.' });
        return;
      }
      const rows = await queryRows<Record<string, unknown>[]>(
        `SELECT id, category_id, title, summary, chart_focus AS "chartFocus", photo,
                booking_service_id AS "bookingServiceId", sort_order, is_active,
                created_at, updated_at
         FROM services WHERE id = ? LIMIT 1`,
        [id]
      );
      sendJson(res, 200, { service: mapServiceRow(rows[0]) });
      return;
    }

    sendJson(res, 404, { error: 'Services endpoint not found.' });
  } catch (err) {
    handleApiError(res, err);
  }
}
