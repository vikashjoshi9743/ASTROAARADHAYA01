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
  categorizedFaqUpsertSchema,
  createAdminReview,
  createCategorizedFaq,
  createGuide,
  createLead,
  createPublicReview,
  createServiceFaq,
  deleteAdminReview,
  deleteCategorizedFaq,
  deleteGuide,
  deleteLead,
  deleteServiceFaq,
  faqGroupSchema,
  getAdminFaqs,
  getAdminGuides,
  getAdminLeads,
  getAdminReviews,
  getPublicFaqs,
  getPublicGuides,
  getPublicReviews,
  getSiteSettings,
  guidePatchSchema,
  guideUpsertSchema,
  idParamSchema,
  leadCreateSchema,
  leadPatchSchema,
  patchAdminReview,
  patchGuidePublish,
  reviewAdminCreateSchema,
  reviewAdminUpdateSchema,
  reviewPatchSchema,
  reviewPublicSubmitSchema,
  serviceFaqUpsertSchema,
  siteSettingsUpdateSchema,
  updateAdminReview,
  updateCategorizedFaq,
  updateGuide,
  updateLead,
  updateServiceFaq,
  updateSiteSettings,
} from './localSiteContentStore.js';

const MAX_PAYLOAD_BYTES = 256_000;
const PUBLIC_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const PUBLIC_RATE_LIMIT_MAX = 20;

const publicRateBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function allowPublicPost(req: IncomingMessage, bucketName: string): boolean {
  const key = `${bucketName}:${getClientIp(req)}`;
  const now = Date.now();
  const entry = publicRateBuckets.get(key);
  if (!entry || now >= entry.resetAt) {
    publicRateBuckets.set(key, { count: 1, resetAt: now + PUBLIC_RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= PUBLIC_RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

function matchesPrefix(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

export async function handleLocalSiteContentApi(
  req: IncomingMessage,
  res: ServerResponse
): Promise<boolean> {
  assertDevelopmentOnly();

  const rawUrl = req.url || '/';
  const parsedUrl = new URL(rawUrl, 'http://localhost');
  const pathname = parsedUrl.pathname;
  const method = (req.method || 'GET').toUpperCase();

  const isHandledPath =
    matchesPrefix(pathname, '/api/site-settings') ||
    matchesPrefix(pathname, '/api/reviews') ||
    matchesPrefix(pathname, '/api/faqs') ||
    matchesPrefix(pathname, '/api/guides') ||
    matchesPrefix(pathname, '/api/leads');

  if (!isHandledPath) return false;

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && !isSameOrigin(req)) {
    sendJson(res, 403, { error: 'Cross-origin request blocked.' });
    return true;
  }

  try {
    // ── 1. SITE SETTINGS ──────────────────────────────────────
    if (pathname === '/api/site-settings') {
      if (method === 'GET') {
        sendJson(res, 200, { settings: getSiteSettings() });
        return true;
      }
      if (method === 'PUT') {
        const admin = getAuthenticatedAdmin(req);
        if (!admin) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        const input = siteSettingsUpdateSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
        sendJson(res, 200, { settings: updateSiteSettings(input) });
        return true;
      }
      res.setHeader('Allow', 'GET, PUT');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    // ── 2. CLIENT REVIEWS ─────────────────────────────────────
    if (pathname === '/api/reviews/submit') {
      if (method !== 'POST') {
        res.setHeader('Allow', 'POST');
        sendJson(res, 405, { error: `Method ${method} not allowed.` });
        return true;
      }
      if (!allowPublicPost(req, 'review')) {
        sendJson(res, 429, { error: 'Too many submissions. Please try again later.' });
        return true;
      }
      const input = reviewPublicSubmitSchema.parse(await readJsonBody(req, 32_000));
      const review = createPublicReview(input);
      sendJson(res, 201, { review, pendingApproval: true });
      return true;
    }

    if (pathname === '/api/reviews') {
      if (method === 'GET') {
        const scope = (parsedUrl.searchParams.get('scope') || 'public').trim().toLowerCase();
        if (scope === 'admin') {
          const admin = getAuthenticatedAdmin(req);
          if (!admin) {
            sendJson(res, 401, { error: 'Authentication required.' });
            return true;
          }
          sendJson(res, 200, { reviews: getAdminReviews() });
          return true;
        }
        sendJson(res, 200, { reviews: getPublicReviews() });
        return true;
      }
      if (method === 'POST') {
        const admin = getAuthenticatedAdmin(req);
        if (!admin) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        const input = reviewAdminCreateSchema.parse(await readJsonBody(req, 64_000));
        sendJson(res, 201, { review: createAdminReview(input) });
        return true;
      }
      res.setHeader('Allow', 'GET, POST');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    if (pathname.startsWith('/api/reviews/')) {
      const admin = getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: 'Authentication required.' });
        return true;
      }
      const rawId = pathname.slice('/api/reviews/'.length);
      if (!rawId || rawId.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      const id = idParamSchema.parse(rawId);

      if (method === 'PUT') {
        const input = reviewAdminUpdateSchema.parse(await readJsonBody(req, 64_000));
        const review = updateAdminReview(id, input);
        if (!review) {
          sendJson(res, 404, { error: 'Review not found.' });
          return true;
        }
        sendJson(res, 200, { review });
        return true;
      }
      if (method === 'PATCH') {
        const patch = reviewPatchSchema.parse(await readJsonBody(req, 16_000));
        const review = patchAdminReview(id, patch);
        if (!review) {
          sendJson(res, 404, { error: 'Review not found.' });
          return true;
        }
        sendJson(res, 200, { review });
        return true;
      }
      if (method === 'DELETE') {
        if (!deleteAdminReview(id)) {
          sendJson(res, 404, { error: 'Review not found.' });
          return true;
        }
        sendJson(res, 200, { ok: true, id });
        return true;
      }
      res.setHeader('Allow', 'PUT, PATCH, DELETE');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    // ── 3. FAQS ───────────────────────────────────────────────
    if (pathname === '/api/faqs') {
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
        sendJson(res, 200, getAdminFaqs());
        return true;
      }
      sendJson(res, 200, getPublicFaqs());
      return true;
    }

    if (pathname.startsWith('/api/faqs/')) {
      const admin = getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: 'Authentication required.' });
        return true;
      }
      const parts = pathname.slice('/api/faqs/'.length).split('/').filter(Boolean);
      if (parts.length < 1 || parts.length > 2) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      const group = faqGroupSchema.parse(parts[0]);

      if (parts.length === 1) {
        if (method !== 'POST') {
          res.setHeader('Allow', 'POST');
          sendJson(res, 405, { error: `Method ${method} not allowed.` });
          return true;
        }
        const body = await readJsonBody(req, 64_000);
        if (group === 'service') {
          const faq = createServiceFaq(serviceFaqUpsertSchema.parse(body));
          sendJson(res, 201, { faq });
          return true;
        }
        const faq = createCategorizedFaq(categorizedFaqUpsertSchema.parse(body));
        sendJson(res, 201, { faq });
        return true;
      }

      const id = idParamSchema.parse(parts[1]);
      if (method === 'PUT') {
        const body = await readJsonBody(req, 64_000);
        const faq =
          group === 'service'
            ? updateServiceFaq(id, serviceFaqUpsertSchema.parse(body))
            : updateCategorizedFaq(id, categorizedFaqUpsertSchema.parse(body));
        if (!faq) {
          sendJson(res, 404, { error: 'FAQ not found.' });
          return true;
        }
        sendJson(res, 200, { faq });
        return true;
      }
      if (method === 'DELETE') {
        const ok = group === 'service' ? deleteServiceFaq(id) : deleteCategorizedFaq(id);
        if (!ok) {
          sendJson(res, 404, { error: 'FAQ not found.' });
          return true;
        }
        sendJson(res, 200, { ok: true, id });
        return true;
      }
      res.setHeader('Allow', 'PUT, DELETE');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    // ── 4. GUIDES / BLOG ──────────────────────────────────────
    if (pathname === '/api/guides') {
      if (method === 'GET') {
        const scope = (parsedUrl.searchParams.get('scope') || 'public').trim().toLowerCase();
        if (scope === 'admin') {
          const admin = getAuthenticatedAdmin(req);
          if (!admin) {
            sendJson(res, 401, { error: 'Authentication required.' });
            return true;
          }
          sendJson(res, 200, { guides: getAdminGuides() });
          return true;
        }
        sendJson(res, 200, { guides: getPublicGuides() });
        return true;
      }
      if (method === 'POST') {
        const admin = getAuthenticatedAdmin(req);
        if (!admin) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        const input = guideUpsertSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
        try {
          sendJson(res, 201, { guide: createGuide(input) });
        } catch (err) {
          if (err instanceof Error && err.message === 'DUPLICATE_SLUG') {
            sendJson(res, 409, { error: 'A guide with this slug already exists.' });
            return true;
          }
          throw err;
        }
        return true;
      }
      res.setHeader('Allow', 'GET, POST');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    if (pathname.startsWith('/api/guides/')) {
      const admin = getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: 'Authentication required.' });
        return true;
      }
      const rawSlug = pathname.slice('/api/guides/'.length);
      if (!rawSlug || rawSlug.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      const slug = idParamSchema.parse(rawSlug);
      if (method === 'PUT') {
        const input = guideUpsertSchema.parse(await readJsonBody(req, MAX_PAYLOAD_BYTES));
        const guide = updateGuide(slug, input);
        if (!guide) {
          sendJson(res, 404, { error: 'Guide not found.' });
          return true;
        }
        sendJson(res, 200, { guide });
        return true;
      }
      if (method === 'PATCH') {
        const { is_published } = guidePatchSchema.parse(await readJsonBody(req, 16_000));
        const guide = patchGuidePublish(slug, is_published);
        if (!guide) {
          sendJson(res, 404, { error: 'Guide not found.' });
          return true;
        }
        sendJson(res, 200, { guide });
        return true;
      }
      if (method === 'DELETE') {
        if (!deleteGuide(slug)) {
          sendJson(res, 404, { error: 'Guide not found.' });
          return true;
        }
        sendJson(res, 200, { ok: true, slug });
        return true;
      }
      res.setHeader('Allow', 'PUT, PATCH, DELETE');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    // ── 5. BOOKING LEADS INBOX ────────────────────────────────
    if (pathname === '/api/leads') {
      if (method === 'POST') {
        if (!allowPublicPost(req, 'lead')) {
          sendJson(res, 429, { error: 'Too many inquiries. Please try again later.' });
          return true;
        }
        const input = leadCreateSchema.parse(await readJsonBody(req, 32_000));
        const lead = createLead(input);
        sendJson(res, 201, { ok: true, id: lead.id, refId: lead.refId });
        return true;
      }
      if (method === 'GET') {
        const admin = getAuthenticatedAdmin(req);
        if (!admin) {
          sendJson(res, 401, { error: 'Authentication required.' });
          return true;
        }
        sendJson(res, 200, { leads: getAdminLeads() });
        return true;
      }
      res.setHeader('Allow', 'GET, POST');
      sendJson(res, 405, { error: `Method ${method} not allowed.` });
      return true;
    }

    if (pathname.startsWith('/api/leads/')) {
      const admin = getAuthenticatedAdmin(req);
      if (!admin) {
        sendJson(res, 401, { error: 'Authentication required.' });
        return true;
      }
      const rawId = pathname.slice('/api/leads/'.length);
      if (!rawId || rawId.includes('/')) {
        sendJson(res, 404, { error: 'API route not found.' });
        return true;
      }
      const id = idParamSchema.parse(rawId);
      if (method === 'PATCH') {
        const patch = leadPatchSchema.parse(await readJsonBody(req, 32_000));
        const lead = updateLead(id, patch);
        if (!lead) {
          sendJson(res, 404, { error: 'Lead not found.' });
          return true;
        }
        sendJson(res, 200, { lead });
        return true;
      }
      if (method === 'DELETE') {
        if (!deleteLead(id)) {
          sendJson(res, 404, { error: 'Lead not found.' });
          return true;
        }
        sendJson(res, 200, { ok: true, id });
        return true;
      }
      res.setHeader('Allow', 'PATCH, DELETE');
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
