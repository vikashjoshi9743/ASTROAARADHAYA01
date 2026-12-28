import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getAuthenticatedAdmin,
  handleError,
  isSameOrigin,
  readJsonBody,
  sendJson,
} from './localFestivalApi.js';
import { assertDevelopmentOnly } from './localFestivalStore.js';
import {
  announcementStripUpdateSchema,
  carouselIntervalSchema,
  createHomeSlide,
  deleteHomeSlide,
  getBannersForAdmin,
  getBannersForPublic,
  homeHeroUpdateSchema,
  homeSlideCreateSchema,
  homeSlideUpdateSchema,
  pageBannerKeySchema,
  pageBannerUpdateSchema,
  patchSlideActiveSchema,
  slideIdSchema,
  toggleHomeSlideActive,
  updateAnnouncementStrip,
  updateCarouselInterval,
  updateHomeHero,
  updateHomeSlide,
  updatePageTopBanner,
} from './localBannersStore.js';

const MAX_PAYLOAD_BYTES = 256_000;

export async function handleLocalBannersApi(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  assertDevelopmentOnly();

  const rawUrl = req.url || '/';
  const parsedUrl = new URL(rawUrl, 'http://localhost');
  const pathname = parsedUrl.pathname;
  const method = (req.method || 'GET').toUpperCase();

  if (pathname !== '/api/banners' && !pathname.startsWith('/api/banners/')) {
    return false;
  }

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !isSameOrigin(req)) {
    sendJson(res, 403, { error: 'Cross-origin request blocked.' });
    return true;
  }

  try {
    // 1. GET /api/banners (public active config, or ?scope=admin)
    if (pathname === '/api/banners') {
      if (method !== 'GET') {
        res.setHeader('Allow', 'GET');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const scope = (parsedUrl.searchParams.get('scope') || 'public').trim().toLowerCase();
      if (scope === 'admin') {
        const admin = getAuthenticatedAdmin(req);
        if (!admin) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        sendJson(res, 200, getBannersForAdmin());
        return true;
      }
      sendJson(res, 200, getBannersForPublic());
      return true;
    }

    // All write routes require authenticated admin session.
    const admin = getAuthenticatedAdmin(req);
    if (!admin) {
      sendJson(res, 401, { error: 'Authentication required.' });
      return true;
    }

    // 2. PUT /api/banners/announcement-strip
    if (pathname === '/api/banners/announcement-strip') {
      if (method !== 'PUT') {
        res.setHeader('Allow', 'PUT');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const input = announcementStripUpdateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
      const announcementStrip = updateAnnouncementStrip(input);
      sendJson(res, 200, { announcementStrip });
      return true;
    }

    // 3. PUT /api/banners/home-hero
    if (pathname === '/api/banners/home-hero') {
      if (method !== 'PUT') {
        res.setHeader('Allow', 'PUT');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const input = homeHeroUpdateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
      const homeHero = updateHomeHero(input);
      sendJson(res, 200, { homeHero });
      return true;
    }

    // 4. PUT /api/banners/carousel-interval
    if (pathname === '/api/banners/carousel-interval') {
      if (method !== 'PUT') {
        res.setHeader('Allow', 'PUT');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const { carouselIntervalMs } = carouselIntervalSchema.parse(
        await readJsonBody(req, 64_000)
      );
      const updated = updateCarouselInterval(carouselIntervalMs);
      sendJson(res, 200, { carouselIntervalMs: updated });
      return true;
    }

    // 5. PUT /api/banners/pages/:pageKey
    if (pathname.startsWith('/api/banners/pages/')) {
      const keyRaw = pathname.slice('/api/banners/pages/'.length);
      if (!keyRaw || keyRaw.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      if (method !== 'PUT') {
        res.setHeader('Allow', 'PUT');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const pageKey = pageBannerKeySchema.parse(keyRaw);
      const input = pageBannerUpdateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
      const pageBanner = updatePageTopBanner(pageKey, input);
      if (!pageBanner) {
        sendJson(res, 404, { error: 'Page banner not found.' });
        return true;
      }
      sendJson(res, 200, { pageBanner });
      return true;
    }

    // 6. POST /api/banners/slides
    if (pathname === '/api/banners/slides') {
      if (method !== 'POST') {
        res.setHeader('Allow', 'POST');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      const input = homeSlideCreateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
      try {
        const slide = createHomeSlide(input);
        sendJson(res, 201, { slide });
      } catch (err) {
        if (err instanceof Error && err.message === 'DUPLICATE_ID') {
          sendJson(res, 409, { error: 'A slide with this ID already exists.' });
          return true;
        }
        throw err;
      }
      return true;
    }

    // 7. PUT / PATCH / DELETE /api/banners/slides/:id
    if (pathname.startsWith('/api/banners/slides/')) {
      const idRaw = pathname.slice('/api/banners/slides/'.length);
      if (!idRaw || idRaw.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      const id = slideIdSchema.parse(idRaw);

      if (method === 'PUT') {
        const input = homeSlideUpdateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
        const slide = updateHomeSlide(id, input);
        if (!slide) {
          sendJson(res, 404, { error: 'Slide not found.' });
          return true;
        }
        sendJson(res, 200, { slide });
        return true;
      }

      if (method === 'PATCH') {
        const { is_active } = patchSlideActiveSchema.parse(await readJsonBody(req, 64_000));
        const slide = toggleHomeSlideActive(id, is_active);
        if (!slide) {
          sendJson(res, 404, { error: 'Slide not found.' });
          return true;
        }
        sendJson(res, 200, { slide });
        return true;
      }

      if (method === 'DELETE') {
        const deleted = deleteHomeSlide(id);
        if (!deleted) {
          sendJson(res, 404, { error: 'Slide not found.' });
          return true;
        }
        sendJson(res, 200, { ok: true, id });
        return true;
      }

      res.setHeader('Allow', 'PUT, PATCH, DELETE');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    sendJson(res, 404, { error: 'API route not found.' });
    return true;
  } catch (error) {
    handleError(res, error);
    return true;
  }
}
