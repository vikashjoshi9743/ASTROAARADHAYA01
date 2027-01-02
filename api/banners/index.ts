import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdminAsync } from '../_lib/auth.js';
import { executeStatement, queryRows } from '../_lib/db.js';
import {
  allowMethods,
  handleApiError,
  parseJsonBody,
  requireSameOrigin,
  sendJson,
} from '../_lib/http.js';

interface BannerRow {
  key: string;
  payload: unknown;
}

const localizedTextSchema = z.object({
  en: z.string().trim().max(2000),
  hi: z.string().trim().max(2000),
});

const pageBannerUpdateSchema = z.object({
  imageUrl: z.string().trim().max(500),
  alt: localizedTextSchema,
  ariaLabel: localizedTextSchema,
  linkTarget: z.string().trim().max(500),
  linkAriaLabel: localizedTextSchema,
  is_active: z.boolean(),
});

const carouselIntervalSchema = z.object({
  carouselIntervalMs: z.number().int().min(2000).max(30000),
});

const patchSlideActiveSchema = z.object({
  is_active: z.boolean(),
});

async function loadBannersMap(): Promise<Record<string, unknown>> {
  const rows = await queryRows<BannerRow[]>(`SELECT key, payload FROM site_banners`);
  const map: Record<string, unknown> = {};
  for (const r of rows) {
    map[r.key] = r.payload;
  }
  return map;
}

async function upsertBannerKey(key: string, value: unknown): Promise<void> {
  await executeStatement(
    `INSERT INTO site_banners (key, payload, updated_at)
     VALUES (?, ?::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
    [key, JSON.stringify(value)]
  );
}

function getSubPath(req: VercelRequest): string {
  const pathname = new URL(req.url || '/api/banners', 'http://localhost').pathname.replace(/\/+$/, '');
  return pathname.startsWith('/api/banners/') ? pathname.slice('/api/banners/'.length) : '';
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  const sub = getSubPath(req);

  try {
    // 1. Base route: GET /api/banners or PUT /api/banners (bulk)
    if (!sub) {
      if (!allowMethods(req, res, ['GET', 'PUT'])) return;

      if (method === 'GET') {
        const scope = typeof req.query.scope === 'string' ? req.query.scope.trim().toLowerCase() : 'public';
        if (scope === 'admin') {
          const session = await requireAdminAsync(req, res);
          if (!session) return;
        }

        const map = await loadBannersMap();
        if (!map.homeHero || !map.pageBanners || !map.homeSlides) {
          sendJson(res, 200, { homeHero: null, pageBanners: [], homeSlides: [] });
          return;
        }

        const rawSlides = Array.isArray(map.homeSlides) ? map.homeSlides : [];
        const homeSlides =
          scope === 'admin'
            ? rawSlides
            : rawSlides.filter((s) => (s as { is_active?: boolean }).is_active !== false);

        const payload = {
          version: 1,
          updated_at: new Date().toISOString(),
          announcementStrip: map.announcementStrip ?? null,
          homeHero: map.homeHero,
          carouselIntervalMs:
            typeof map.carouselIntervalMs === 'number' ? map.carouselIntervalMs : 2000,
          pageBanners: map.pageBanners,
          homeSlides,
          emotionalQuotes: map.emotionalQuotes ?? null,
        };

        sendJson(
          res,
          200,
          payload,
          scope === 'admin' ? undefined : 'no-store, max-age=0'
        );
        return;
      }

      if (!requireSameOrigin(req, res)) return;
      const session = await requireAdminAsync(req, res);
      if (!session) return;

      const body = parseJsonBody(req) as Record<string, unknown>;
      if (!body || typeof body !== 'object') {
        sendJson(res, 400, { error: 'Invalid banners payload.' });
        return;
      }

      for (const [key, value] of Object.entries(body)) {
        if (
          ['homeHero', 'announcementStrip', 'pageBanners', 'homeSlides', 'carouselIntervalMs', 'emotionalQuotes'].includes(
            key
          )
        ) {
          await upsertBannerKey(key, value);
        }
      }

      sendJson(res, 200, { ok: true });
      return;
    }

    // All sub-routes require admin authentication
    if (!requireSameOrigin(req, res)) return;
    const session = await requireAdminAsync(req, res);
    if (!session) return;

    // 2. PUT /api/banners/pages/:pageKey
    if (sub.startsWith('pages/')) {
      const pageKey = decodeURIComponent(sub.slice('pages/'.length));
      if (!pageKey || pageKey.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return;
      }
      if (!allowMethods(req, res, ['PUT'])) return;

      const input = pageBannerUpdateSchema.parse(parseJsonBody(req));
      const map = await loadBannersMap();
      const list = Array.isArray(map.pageBanners)
        ? (map.pageBanners as Array<Record<string, unknown>>)
        : [];
      const idx = list.findIndex((b) => b.pageKey === pageKey);
      if (idx === -1) {
        sendJson(res, 404, { error: 'Page banner not found.' });
        return;
      }

      const updated = {
        ...list[idx],
        ...input,
        pageKey,
      };
      const nextList = [...list];
      nextList[idx] = updated;
      await upsertBannerKey('pageBanners', nextList);
      sendJson(res, 200, { pageBanner: updated });
      return;
    }

    // 3. PUT /api/banners/announcement-strip
    if (sub === 'announcement-strip') {
      if (!allowMethods(req, res, ['PUT'])) return;
      const body = parseJsonBody(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        sendJson(res, 400, { error: 'Invalid announcement strip payload.' });
        return;
      }
      await upsertBannerKey('announcementStrip', body);
      sendJson(res, 200, { announcementStrip: body });
      return;
    }

    // 4. PUT /api/banners/home-hero
    if (sub === 'home-hero') {
      if (!allowMethods(req, res, ['PUT'])) return;
      const body = parseJsonBody(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        sendJson(res, 400, { error: 'Invalid home hero payload.' });
        return;
      }
      await upsertBannerKey('homeHero', body);
      sendJson(res, 200, { homeHero: body });
      return;
    }

    // 5. PUT /api/banners/carousel-interval
    if (sub === 'carousel-interval') {
      if (!allowMethods(req, res, ['PUT'])) return;
      const { carouselIntervalMs } = carouselIntervalSchema.parse(parseJsonBody(req));
      await upsertBannerKey('carouselIntervalMs', carouselIntervalMs);
      sendJson(res, 200, { carouselIntervalMs });
      return;
    }

    // 6. POST /api/banners/slides
    if (sub === 'slides') {
      if (!allowMethods(req, res, ['POST'])) return;
      const body = parseJsonBody(req) as Record<string, unknown>;
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        sendJson(res, 400, { error: 'Invalid slide payload.' });
        return;
      }

      const map = await loadBannersMap();
      const slides = Array.isArray(map.homeSlides)
        ? (map.homeSlides as Array<Record<string, unknown>>)
        : [];
      const rawId = typeof body.id === 'string' && body.id.trim() ? body.id.trim() : '';
      const slideId = rawId || `slide-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;

      if (slides.some((s) => s.id === slideId)) {
        sendJson(res, 409, { error: 'A slide with this ID already exists.' });
        return;
      }

      const newSlide: Record<string, unknown> = { ...body, id: slideId };
      const nextSlides = [...slides, newSlide].sort(
        (a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0)
      );
      await upsertBannerKey('homeSlides', nextSlides);
      sendJson(res, 201, { slide: newSlide });
      return;
    }

    // 7. PUT / PATCH / DELETE /api/banners/slides/:id
    if (sub.startsWith('slides/')) {
      const id = decodeURIComponent(sub.slice('slides/'.length));
      if (!id || id.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return;
      }
      if (!allowMethods(req, res, ['PUT', 'PATCH', 'DELETE'])) return;

      const map = await loadBannersMap();
      const slides = Array.isArray(map.homeSlides)
        ? (map.homeSlides as Array<Record<string, unknown>>)
        : [];
      const idx = slides.findIndex((s) => s.id === id);
      if (idx === -1) {
        sendJson(res, 404, { error: 'Slide not found.' });
        return;
      }

      if (method === 'DELETE') {
        const nextSlides = slides.filter((s) => s.id !== id);
        await upsertBannerKey('homeSlides', nextSlides);
        sendJson(res, 200, { ok: true, id });
        return;
      }

      if (method === 'PATCH') {
        const { is_active } = patchSlideActiveSchema.parse(parseJsonBody(req));
        const updated = { ...slides[idx], is_active };
        const nextSlides = [...slides];
        nextSlides[idx] = updated;
        await upsertBannerKey('homeSlides', nextSlides);
        sendJson(res, 200, { slide: updated });
        return;
      }

      const body = parseJsonBody(req) as Record<string, unknown>;
      const updated: Record<string, unknown> = { ...slides[idx], ...body, id };
      const nextSlides = [...slides];
      nextSlides[idx] = updated;
      nextSlides.sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
      await upsertBannerKey('homeSlides', nextSlides);
      sendJson(res, 200, { slide: updated });
      return;
    }

    sendJson(res, 404, { error: 'API route not found.' });
  } catch (err) {
    handleApiError(res, err);
  }
}
