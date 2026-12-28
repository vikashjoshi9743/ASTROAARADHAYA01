import type {
  LeadInquiryRecord,
  LeadSource,
  LeadStatus,
  ManagedCategorizedFaqRecord,
  ManagedGuideRecord,
  ManagedReviewRecord,
  ManagedServiceFaqRecord,
  SiteFaqsConfig,
  SiteSettingsConfig,
} from '@/src/data/siteContentDefaults';
import type { ReviewLanguage } from '@/src/data/reviewsSeedData';
import type { CategorizedFaqItem } from '@/src/data/womenSanctuaryData';

async function parseJson<T>(res: Response): Promise<T> {
  if (res.status === 401) throw new Error('UNAUTHORIZED');
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`API unavailable (${res.status})`);
  }
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  if (!data || typeof data !== 'object') {
    throw new Error('Unexpected response format from API');
  }
  return data;
}

// ── Public Fetchers ───────────────────────────────────────────
export async function fetchPublicSiteSettings(): Promise<SiteSettingsConfig> {
  const res = await fetch('/api/site-settings', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const data = await parseJson<{ settings?: SiteSettingsConfig }>(res);
  if (!data.settings || typeof data.settings !== 'object') {
    throw new Error('Unexpected site settings response');
  }
  return data.settings;
}

export async function fetchPublicReviews(): Promise<ManagedReviewRecord[]> {
  const res = await fetch('/api/reviews', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const data = await parseJson<{ reviews?: ManagedReviewRecord[] }>(res);
  if (!Array.isArray(data.reviews)) {
    throw new Error('Unexpected reviews response');
  }
  return data.reviews;
}

export async function submitPublicReview(input: {
  name: string;
  city: string;
  country: string;
  language: ReviewLanguage;
  rating: number;
  topic: string;
  comment: string;
}): Promise<{ review: ManagedReviewRecord; pendingApproval: boolean }> {
  const res = await fetch('/api/reviews/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson<{ review: ManagedReviewRecord; pendingApproval: boolean }>(res);
}

export async function fetchPublicFaqs(): Promise<SiteFaqsConfig> {
  const res = await fetch('/api/faqs', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const data = await parseJson<Partial<SiteFaqsConfig>>(res);
  if (!Array.isArray(data.serviceFaqs) || !Array.isArray(data.categorizedFaqs)) {
    throw new Error('Unexpected FAQs response');
  }
  return data as SiteFaqsConfig;
}

export async function fetchPublicGuides(): Promise<ManagedGuideRecord[]> {
  const res = await fetch('/api/guides', {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const data = await parseJson<{ guides?: ManagedGuideRecord[] }>(res);
  if (!Array.isArray(data.guides)) {
    throw new Error('Unexpected guides response');
  }
  return data.guides;
}

export async function submitPublicLead(input: {
  refId?: string;
  source: LeadSource;
  name: string;
  contact: string;
  city?: string;
  serviceLabel?: string;
  modeLabel?: string;
  preferredDate?: string;
  birthDetails?: string;
  message?: string;
}): Promise<{ ok: boolean; id: string; refId: string }> {
  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson<{ ok: boolean; id: string; refId: string }>(res);
}

// ── Admin Fetchers & Mutations ────────────────────────────────
export async function updateAdminSiteSettings(
  payload: Omit<SiteSettingsConfig, 'version' | 'updated_at'>
): Promise<SiteSettingsConfig> {
  const res = await fetch('/api/site-settings', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ settings: SiteSettingsConfig }>(res);
  return data.settings;
}

export async function fetchAdminReviews(): Promise<ManagedReviewRecord[]> {
  const res = await fetch('/api/reviews?scope=admin', {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await parseJson<{ reviews: ManagedReviewRecord[] }>(res);
  return data.reviews;
}

export async function createAdminReview(payload: {
  name: string;
  city: string;
  country: string;
  language: ReviewLanguage;
  rating: number | null;
  topic: string;
  comment: string;
  source: 'WhatsApp' | 'Website';
  is_published: boolean;
  is_featured: boolean;
}): Promise<ManagedReviewRecord> {
  const res = await fetch('/api/reviews', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ review: ManagedReviewRecord }>(res);
  return data.review;
}

export async function updateAdminReview(
  id: string,
  payload: {
    name: string;
    city: string;
    country: string;
    language: ReviewLanguage;
    rating: number | null;
    topic: string;
    comment: string;
    source: 'WhatsApp' | 'Website';
    is_published: boolean;
    is_featured: boolean;
  }
): Promise<ManagedReviewRecord> {
  const res = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ review: ManagedReviewRecord }>(res);
  return data.review;
}

export async function patchAdminReview(
  id: string,
  patch: { is_published?: boolean; is_featured?: boolean }
): Promise<ManagedReviewRecord> {
  const res = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ review: ManagedReviewRecord }>(res);
  return data.review;
}

export async function deleteAdminReview(id: string): Promise<void> {
  const res = await fetch(`/api/reviews/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchAdminFaqs(): Promise<SiteFaqsConfig> {
  const res = await fetch('/api/faqs?scope=admin', {
    credentials: 'include',
    cache: 'no-store',
  });
  return parseJson<SiteFaqsConfig>(res);
}

export async function createAdminServiceFaq(payload: {
  question: { en: string; hi: string };
  answer: { en: string; hi: string };
  sort_order: number;
  is_active: boolean;
}): Promise<ManagedServiceFaqRecord> {
  const res = await fetch('/api/faqs/service', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ faq: ManagedServiceFaqRecord }>(res);
  return data.faq;
}

export async function updateAdminServiceFaq(
  id: string,
  payload: {
    question: { en: string; hi: string };
    answer: { en: string; hi: string };
    sort_order: number;
    is_active: boolean;
  }
): Promise<ManagedServiceFaqRecord> {
  const res = await fetch(`/api/faqs/service/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ faq: ManagedServiceFaqRecord }>(res);
  return data.faq;
}

export async function deleteAdminServiceFaq(id: string): Promise<void> {
  const res = await fetch(`/api/faqs/service/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function createAdminCategorizedFaq(payload: {
  category: CategorizedFaqItem['category'];
  question: { en: string; hi: string };
  answer: { en: string; hi: string };
  sort_order: number;
  is_active: boolean;
}): Promise<ManagedCategorizedFaqRecord> {
  const res = await fetch('/api/faqs/categorized', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ faq: ManagedCategorizedFaqRecord }>(res);
  return data.faq;
}

export async function updateAdminCategorizedFaq(
  id: string,
  payload: {
    category: CategorizedFaqItem['category'];
    question: { en: string; hi: string };
    answer: { en: string; hi: string };
    sort_order: number;
    is_active: boolean;
  }
): Promise<ManagedCategorizedFaqRecord> {
  const res = await fetch(`/api/faqs/categorized/${encodeURIComponent(id)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ faq: ManagedCategorizedFaqRecord }>(res);
  return data.faq;
}

export async function deleteAdminCategorizedFaq(id: string): Promise<void> {
  const res = await fetch(`/api/faqs/categorized/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchAdminGuides(): Promise<ManagedGuideRecord[]> {
  const res = await fetch('/api/guides?scope=admin', {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await parseJson<{ guides: ManagedGuideRecord[] }>(res);
  return data.guides;
}

export type GuideUpsertPayload = Omit<ManagedGuideRecord, 'path' | 'updated_at'>;

export async function createAdminGuide(payload: GuideUpsertPayload): Promise<ManagedGuideRecord> {
  const res = await fetch('/api/guides', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ guide: ManagedGuideRecord }>(res);
  return data.guide;
}

export async function updateAdminGuide(
  slug: string,
  payload: GuideUpsertPayload
): Promise<ManagedGuideRecord> {
  const res = await fetch(`/api/guides/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ guide: ManagedGuideRecord }>(res);
  return data.guide;
}

export async function toggleAdminGuidePublish(
  slug: string,
  is_published: boolean
): Promise<ManagedGuideRecord> {
  const res = await fetch(`/api/guides/${encodeURIComponent(slug)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ is_published }),
  });
  const data = await parseJson<{ guide: ManagedGuideRecord }>(res);
  return data.guide;
}

export async function deleteAdminGuide(slug: string): Promise<void> {
  const res = await fetch(`/api/guides/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchAdminLeads(): Promise<LeadInquiryRecord[]> {
  const res = await fetch('/api/leads', {
    credentials: 'include',
    cache: 'no-store',
  });
  const data = await parseJson<{ leads: LeadInquiryRecord[] }>(res);
  return data.leads;
}

export async function patchAdminLead(
  id: string,
  patch: { status?: LeadStatus; notes?: string }
): Promise<LeadInquiryRecord> {
  const res = await fetch(`/api/leads/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ lead: LeadInquiryRecord }>(res);
  return data.lead;
}

export async function deleteAdminLead(id: string): Promise<void> {
  const res = await fetch(`/api/leads/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  await parseJson<{ ok: boolean }>(res);
}
