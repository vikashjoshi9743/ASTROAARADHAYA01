import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  DEFAULT_GUIDES,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_FAQS,
  DEFAULT_SITE_SETTINGS,
  type LeadInquiryRecord,
  type ManagedCategorizedFaqRecord,
  type ManagedGuideRecord,
  type ManagedReviewRecord,
  type ManagedServiceFaqRecord,
  type SiteFaqsConfig,
  type SiteSettingsConfig,
} from '../src/data/siteContentDefaults.js';
import { assertDevelopmentOnly, LOCAL_DATA_DIR } from './localFestivalStore.js';

const SETTINGS_FILE = path.resolve(LOCAL_DATA_DIR, 'site-settings.json');
const REVIEWS_FILE = path.resolve(LOCAL_DATA_DIR, 'reviews.json');
const FAQS_FILE = path.resolve(LOCAL_DATA_DIR, 'faqs.json');
const GUIDES_FILE = path.resolve(LOCAL_DATA_DIR, 'guides.json');
const LEADS_FILE = path.resolve(LOCAL_DATA_DIR, 'leads.json');

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,90}$/;

function normalizeSlug(raw: string, fallback = 'item'): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return cleaned && SLUG_RE.test(cleaned) ? cleaned : fallback;
}

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  assertDevelopmentOnly();
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(LOCAL_DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path.');
  }
  ensureDir(path.dirname(resolved));
  const tmpPath = `${resolved}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, resolved);
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const localizedRequired = (max: number, label: string) =>
  z.object({
    en: z.string().trim().min(1, `${label} (EN) is required.`).max(max),
    hi: z.string().trim().min(1, `${label} (HI) is required.`).max(max),
  });

const localizedOptional = (max: number) =>
  z.object({
    en: z.string().trim().max(max).default(''),
    hi: z.string().trim().max(max).default(''),
  });

const safeHttpsOptionalSchema = z
  .string()
  .trim()
  .max(512)
  .refine(
    (val) => {
      if (val === '') return true;
      try {
        return new URL(val).protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Link must start with https:// or be empty.' }
  )
  .default('');

const safeImageUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (val) => {
      if (val === '') return true;
      if (/^\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val)) return !val.includes('..');
      if (/^\/src\/assets\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val))
        return !val.includes('..');
      if (/^\/api\/local-uploads\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val))
        return !val.includes('..');
      try {
        return new URL(val).protocol === 'https:';
      } catch {
        return false;
      }
    },
    {
      message: 'Image must be an https:// URL, /images/ path, /src/assets/images/ path, or local upload.',
    }
  )
  .default('');

const safeLinkSchema = z
  .string()
  .trim()
  .max(512)
  .refine(
    (val) => {
      if (val === '') return false;
      if (val.startsWith('/') && !val.startsWith('//')) return true;
      try {
        return new URL(val).protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Link must be a relative route (e.g. /booking) or https:// URL.' }
  );

// ───────────────────────────────────────────────────────────────
// 1. Site Settings
// ───────────────────────────────────────────────────────────────

export const siteSettingsUpdateSchema = z.object({
  whatsappDisplayPhone: z.string().trim().min(6).max(40),
  whatsappRawNumber: z
    .string()
    .trim()
    .regex(/^\d{8,15}$/, 'WhatsApp raw number must be 8–15 digits without + or spaces.'),
  contactEmail: z.string().trim().email('Please enter a valid email address.').max(120),
  serviceRegion: localizedRequired(240, 'Service region'),
  consultationHours: localizedRequired(180, 'Consultation hours'),
  cutoffHourIst: z.coerce.number().int().min(0).max(23),
  cutoffMinuteIst: z.coerce.number().int().min(0).max(59),
  introModal: z.object({
    badge: localizedRequired(120, 'Popup badge'),
    title: localizedRequired(180, 'Popup title'),
    subtitle: localizedRequired(360, 'Popup subtitle'),
    ctaLabel: localizedRequired(100, 'Popup button label'),
  }),
  socialLinks: z.object({
    instagram: safeHttpsOptionalSchema,
    youtube: safeHttpsOptionalSchema,
    facebook: safeHttpsOptionalSchema,
  }),
  impactStats: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(60),
        value: z.string().trim().min(1).max(40),
        label: localizedRequired(100, 'Stat label'),
        sublabel: localizedOptional(120),
      })
    )
    .min(1)
    .max(8),
  founderTimeline: z
    .array(
      z.object({
        year: z.string().trim().min(1).max(20),
        title: localizedRequired(140, 'Milestone title'),
        subtitle: localizedOptional(160),
        description: localizedRequired(600, 'Milestone description'),
      })
    )
    .min(1)
    .max(10),
});

export function getSiteSettings(): SiteSettingsConfig {
  assertDevelopmentOnly();
  ensureDir(LOCAL_DATA_DIR);
  if (!fs.existsSync(SETTINGS_FILE)) {
    const seed = clone(DEFAULT_SITE_SETTINGS);
    seed.updated_at = new Date().toISOString();
    writeJsonAtomic(SETTINGS_FILE, seed);
    return seed;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) as Partial<SiteSettingsConfig>;
    return {
      ...clone(DEFAULT_SITE_SETTINGS),
      ...parsed,
      introModal: parsed.introModal ?? clone(DEFAULT_SITE_SETTINGS.introModal),
      socialLinks: parsed.socialLinks ?? clone(DEFAULT_SITE_SETTINGS.socialLinks),
      impactStats: Array.isArray(parsed.impactStats) && parsed.impactStats.length > 0
        ? parsed.impactStats
        : clone(DEFAULT_SITE_SETTINGS.impactStats),
      founderTimeline:
        Array.isArray(parsed.founderTimeline) && parsed.founderTimeline.length > 0
          ? parsed.founderTimeline
          : clone(DEFAULT_SITE_SETTINGS.founderTimeline),
    };
  } catch {
    throw new Error('Could not read local site settings JSON file.');
  }
}

export function updateSiteSettings(
  input: z.infer<typeof siteSettingsUpdateSchema>
): SiteSettingsConfig {
  const next: SiteSettingsConfig = {
    version: 1,
    updated_at: new Date().toISOString(),
    ...input,
  };
  writeJsonAtomic(SETTINGS_FILE, next);
  return next;
}

// ───────────────────────────────────────────────────────────────
// 2. Client Reviews
// ───────────────────────────────────────────────────────────────

export const reviewLanguageSchema = z.enum(['en', 'hi', 'pa']);

export const reviewPublicSubmitSchema = z.object({
  name: z.string().trim().min(2).max(60),
  city: z.string().trim().min(2).max(60),
  country: z.string().trim().min(2).max(60),
  language: reviewLanguageSchema,
  rating: z.coerce.number().int().min(1).max(5),
  topic: z.string().trim().max(80).optional().default(''),
  comment: z.string().trim().min(10).max(600),
});

export const reviewAdminCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  city: z.string().trim().max(80).optional().default(''),
  country: z.string().trim().min(2).max(80),
  language: reviewLanguageSchema,
  rating: z.coerce.number().int().min(1).max(5).nullable().optional(),
  topic: z.string().trim().max(100).optional().default(''),
  comment: z.string().trim().min(5).max(1000),
  source: z.enum(['WhatsApp', 'Website']).optional().default('WhatsApp'),
  is_published: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

export const reviewAdminUpdateSchema = reviewAdminCreateSchema;

export const reviewPatchSchema = z.object({
  is_published: z.boolean().optional(),
  is_featured: z.boolean().optional(),
});

export const idParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine((v) => /^[a-z0-9][a-z0-9_-]*$/i.test(v), { message: 'Invalid record ID.' });

function readReviews(): ManagedReviewRecord[] {
  assertDevelopmentOnly();
  ensureDir(LOCAL_DATA_DIR);
  if (!fs.existsSync(REVIEWS_FILE)) {
    const seed = clone(DEFAULT_REVIEWS);
    writeJsonAtomic(REVIEWS_FILE, seed);
    return seed;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(REVIEWS_FILE, 'utf8'));
    return Array.isArray(parsed) ? (parsed as ManagedReviewRecord[]) : clone(DEFAULT_REVIEWS);
  } catch {
    throw new Error('Could not read local reviews JSON file.');
  }
}

export function getPublicReviews(): ManagedReviewRecord[] {
  return readReviews().filter((r) => r.is_published);
}

export function getAdminReviews(): ManagedReviewRecord[] {
  return readReviews();
}

export function createPublicReview(
  input: z.infer<typeof reviewPublicSubmitSchema>
): ManagedReviewRecord {
  const list = readReviews();
  const entry: ManagedReviewRecord = {
    id: `web-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name: input.name,
    city: input.city,
    country: input.country,
    language: input.language,
    rating: input.rating,
    topic: input.topic || 'Private Consultation',
    comment: input.comment,
    createdAt: new Date().toISOString().slice(0, 10),
    source: 'Website',
    // Strictly hold public submissions for admin approval before publishing.
    is_published: false,
    is_featured: false,
  };
  writeJsonAtomic(REVIEWS_FILE, [entry, ...list]);
  return entry;
}

export function createAdminReview(
  input: z.infer<typeof reviewAdminCreateSchema>
): ManagedReviewRecord {
  const list = readReviews();
  const entry: ManagedReviewRecord = {
    id: `rev-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name: input.name,
    city: input.city,
    country: input.country,
    language: input.language,
    ...(typeof input.rating === 'number' ? { rating: input.rating } : {}),
    ...(input.topic ? { topic: input.topic } : {}),
    comment: input.comment,
    createdAt: new Date().toISOString().slice(0, 10),
    source: input.source,
    is_published: input.is_published,
    is_featured: input.is_featured,
  };
  writeJsonAtomic(REVIEWS_FILE, [entry, ...list]);
  return entry;
}

export function updateAdminReview(
  id: string,
  input: z.infer<typeof reviewAdminUpdateSchema>
): ManagedReviewRecord | null {
  const list = readReviews();
  const idx = list.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  const existing = list[idx];
  const updated: ManagedReviewRecord = {
    ...existing,
    name: input.name,
    city: input.city,
    country: input.country,
    language: input.language,
    comment: input.comment,
    source: input.source,
    is_published: input.is_published,
    is_featured: input.is_featured,
  };
  if (typeof input.rating === 'number') {
    updated.rating = input.rating;
  } else {
    delete updated.rating;
  }
  if (input.topic) {
    updated.topic = input.topic;
  } else {
    delete updated.topic;
  }
  list[idx] = updated;
  writeJsonAtomic(REVIEWS_FILE, list);
  return updated;
}

export function patchAdminReview(
  id: string,
  patch: z.infer<typeof reviewPatchSchema>
): ManagedReviewRecord | null {
  const list = readReviews();
  const idx = list.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  const updated: ManagedReviewRecord = {
    ...list[idx],
    ...(patch.is_published !== undefined ? { is_published: patch.is_published } : {}),
    ...(patch.is_featured !== undefined ? { is_featured: patch.is_featured } : {}),
  };
  list[idx] = updated;
  writeJsonAtomic(REVIEWS_FILE, list);
  return updated;
}

export function deleteAdminReview(id: string): boolean {
  const list = readReviews();
  const next = list.filter((r) => r.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic(REVIEWS_FILE, next);
  return true;
}

// ───────────────────────────────────────────────────────────────
// 3. FAQs (Service FAQs + Privacy/Categorized FAQs)
// ───────────────────────────────────────────────────────────────

export const faqGroupSchema = z.enum(['service', 'categorized']);
export const faqCategorySchema = z.enum(['privacy', 'love', 'global', 'remedies']);

export const serviceFaqUpsertSchema = z.object({
  id: z.string().trim().max(80).optional(),
  question: localizedRequired(360, 'Question'),
  answer: localizedRequired(1800, 'Answer'),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().default(true),
});

export const categorizedFaqUpsertSchema = serviceFaqUpsertSchema.extend({
  category: faqCategorySchema,
});

function sortByOrder<T extends { sort_order: number; id: string }>(items: T[]): T[] {
  return [...items].sort((a, b) =>
    a.sort_order !== b.sort_order ? a.sort_order - b.sort_order : a.id.localeCompare(b.id)
  );
}

function readFaqs(): SiteFaqsConfig {
  assertDevelopmentOnly();
  ensureDir(LOCAL_DATA_DIR);
  if (!fs.existsSync(FAQS_FILE)) {
    const seed = clone(DEFAULT_SITE_FAQS);
    seed.updated_at = new Date().toISOString();
    writeJsonAtomic(FAQS_FILE, seed);
    return seed;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(FAQS_FILE, 'utf8')) as Partial<SiteFaqsConfig>;
    return {
      version: Number(parsed.version) || 1,
      updated_at: String(parsed.updated_at || new Date().toISOString()),
      serviceFaqs: sortByOrder(
        Array.isArray(parsed.serviceFaqs) ? parsed.serviceFaqs : clone(DEFAULT_SITE_FAQS.serviceFaqs)
      ),
      categorizedFaqs: sortByOrder(
        Array.isArray(parsed.categorizedFaqs)
          ? parsed.categorizedFaqs
          : clone(DEFAULT_SITE_FAQS.categorizedFaqs)
      ),
    };
  } catch {
    throw new Error('Could not read local FAQs JSON file.');
  }
}

export function getPublicFaqs(): SiteFaqsConfig {
  const store = readFaqs();
  return {
    ...store,
    serviceFaqs: store.serviceFaqs.filter((f) => f.is_active),
    categorizedFaqs: store.categorizedFaqs.filter((f) => f.is_active),
  };
}

export function getAdminFaqs(): SiteFaqsConfig {
  return readFaqs();
}

export function createServiceFaq(
  input: z.infer<typeof serviceFaqUpsertSchema>
): ManagedServiceFaqRecord {
  const store = readFaqs();
  const ids = new Set(store.serviceFaqs.map((f) => f.id));
  const base = normalizeSlug(input.id || input.question.en.slice(0, 40), 'faq');
  let id = base;
  let n = 2;
  while (ids.has(id)) {
    id = `${base}-${n++}`;
  }
  const maxOrder = store.serviceFaqs.reduce((m, f) => Math.max(m, f.sort_order), -1);
  const record: ManagedServiceFaqRecord = {
    id,
    question: input.question,
    answer: input.answer,
    sort_order: input.sort_order ?? maxOrder + 1,
    is_active: input.is_active,
  };
  store.serviceFaqs = sortByOrder([...store.serviceFaqs, record]);
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(FAQS_FILE, store);
  return record;
}

export function updateServiceFaq(
  id: string,
  input: z.infer<typeof serviceFaqUpsertSchema>
): ManagedServiceFaqRecord | null {
  const store = readFaqs();
  const idx = store.serviceFaqs.findIndex((f) => f.id === id);
  if (idx < 0) return null;
  const updated: ManagedServiceFaqRecord = {
    ...store.serviceFaqs[idx],
    question: input.question,
    answer: input.answer,
    sort_order: input.sort_order ?? store.serviceFaqs[idx].sort_order,
    is_active: input.is_active,
  };
  store.serviceFaqs[idx] = updated;
  store.serviceFaqs = sortByOrder(store.serviceFaqs);
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(FAQS_FILE, store);
  return updated;
}

export function deleteServiceFaq(id: string): boolean {
  const store = readFaqs();
  const next = store.serviceFaqs.filter((f) => f.id !== id);
  if (next.length === store.serviceFaqs.length) return false;
  store.serviceFaqs = next;
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(FAQS_FILE, store);
  return true;
}

export function createCategorizedFaq(
  input: z.infer<typeof categorizedFaqUpsertSchema>
): ManagedCategorizedFaqRecord {
  const store = readFaqs();
  const ids = new Set(store.categorizedFaqs.map((f) => f.id));
  const base = normalizeSlug(input.id || `${input.category}-${input.question.en.slice(0, 32)}`, 'faq');
  let id = base;
  let n = 2;
  while (ids.has(id)) {
    id = `${base}-${n++}`;
  }
  const maxOrder = store.categorizedFaqs.reduce((m, f) => Math.max(m, f.sort_order), -1);
  const record: ManagedCategorizedFaqRecord = {
    id,
    category: input.category,
    question: input.question,
    answer: input.answer,
    sort_order: input.sort_order ?? maxOrder + 1,
    is_active: input.is_active,
  };
  store.categorizedFaqs = sortByOrder([...store.categorizedFaqs, record]);
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(FAQS_FILE, store);
  return record;
}

export function updateCategorizedFaq(
  id: string,
  input: z.infer<typeof categorizedFaqUpsertSchema>
): ManagedCategorizedFaqRecord | null {
  const store = readFaqs();
  const idx = store.categorizedFaqs.findIndex((f) => f.id === id);
  if (idx < 0) return null;
  const updated: ManagedCategorizedFaqRecord = {
    ...store.categorizedFaqs[idx],
    category: input.category,
    question: input.question,
    answer: input.answer,
    sort_order: input.sort_order ?? store.categorizedFaqs[idx].sort_order,
    is_active: input.is_active,
  };
  store.categorizedFaqs[idx] = updated;
  store.categorizedFaqs = sortByOrder(store.categorizedFaqs);
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(FAQS_FILE, store);
  return updated;
}

export function deleteCategorizedFaq(id: string): boolean {
  const store = readFaqs();
  const next = store.categorizedFaqs.filter((f) => f.id !== id);
  if (next.length === store.categorizedFaqs.length) return false;
  store.categorizedFaqs = next;
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(FAQS_FILE, store);
  return true;
}

// ───────────────────────────────────────────────────────────────
// 4. Astrology Guides / Blog
// ───────────────────────────────────────────────────────────────

export const guideClusterSchema = z.enum(['love', 'marriage', 'abroad', 'healing']);

const guideSectionSchema = z.object({
  heading: localizedRequired(240, 'Section heading'),
  paragraphs: z.array(localizedRequired(2500, 'Paragraph')).min(1).max(10),
});

export const guideUpsertSchema = z.object({
  slug: z.string().trim().max(90).optional(),
  cluster: guideClusterSchema,
  clusterLabel: localizedRequired(120, 'Cluster label'),
  readTime: localizedRequired(60, 'Read time'),
  image: safeImageUrlSchema,
  imageAlt: localizedOptional(320),
  targetMarkets: z.string().trim().max(180).default('India, UK, Canada, USA, UAE'),
  primaryKeyword: z.string().trim().max(180).default(''),
  title: localizedRequired(260, 'Guide title'),
  seoTitle: localizedOptional(200),
  seoDescription: localizedOptional(380),
  summary: localizedRequired(600, 'Guide summary'),
  sections: z.array(guideSectionSchema).min(1).max(12),
  faq: z.object({
    q: localizedRequired(360, 'FAQ question'),
    a: localizedRequired(1500, 'FAQ answer'),
  }),
  relatedServicePath: safeLinkSchema.default('/booking'),
  relatedServiceLabel: localizedRequired(120, 'Related CTA label'),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
  is_published: z.boolean().default(true),
});

export const guidePatchSchema = z.object({
  is_published: z.boolean(),
});

function readGuides(): ManagedGuideRecord[] {
  assertDevelopmentOnly();
  ensureDir(LOCAL_DATA_DIR);
  if (!fs.existsSync(GUIDES_FILE)) {
    const seed = clone(DEFAULT_GUIDES);
    writeJsonAtomic(GUIDES_FILE, seed);
    return seed;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(GUIDES_FILE, 'utf8'));
    if (!Array.isArray(parsed)) return clone(DEFAULT_GUIDES);
    return (parsed as ManagedGuideRecord[]).sort((a, b) =>
      a.sort_order !== b.sort_order ? a.sort_order - b.sort_order : a.slug.localeCompare(b.slug)
    );
  } catch {
    throw new Error('Could not read local guides JSON file.');
  }
}

export function getPublicGuides(): ManagedGuideRecord[] {
  return readGuides().filter((g) => g.is_published);
}

export function getAdminGuides(): ManagedGuideRecord[] {
  return readGuides();
}

export function createGuide(input: z.infer<typeof guideUpsertSchema>): ManagedGuideRecord {
  const list = readGuides();
  const existingSlugs = new Set(list.map((g) => g.slug));
  const rawSlug = normalizeSlug(input.slug || input.title.en, 'vedic-guide');
  if (input.slug && input.slug.trim() && existingSlugs.has(rawSlug)) {
    throw new Error('DUPLICATE_SLUG');
  }
  let slug = rawSlug;
  let n = 2;
  while (existingSlugs.has(slug)) {
    slug = `${rawSlug}-${n++}`;
  }
  const maxOrder = list.reduce((m, g) => Math.max(m, g.sort_order), -1);
  const record: ManagedGuideRecord = {
    slug,
    path: `/guides/${slug}`,
    cluster: input.cluster,
    clusterLabel: input.clusterLabel,
    readTime: input.readTime,
    image: input.image || '/src/assets/images/astrology_kundli_reading_1797829809676.webp',
    imageAlt: {
      en: input.imageAlt.en || input.title.en,
      hi: input.imageAlt.hi || input.title.hi,
    },
    targetMarkets: input.targetMarkets,
    primaryKeyword: input.primaryKeyword || input.title.en.toLowerCase().slice(0, 80),
    title: input.title,
    seoTitle: {
      en: input.seoTitle.en || `${input.title.en} | Astro Aaradhya`,
      hi: input.seoTitle.hi || `${input.title.hi} | एस्ट्रो आराध्या`,
    },
    seoDescription: {
      en: input.seoDescription.en || input.summary.en.slice(0, 160),
      hi: input.seoDescription.hi || input.summary.hi.slice(0, 160),
    },
    summary: input.summary,
    sections: input.sections,
    faq: input.faq,
    relatedServicePath: input.relatedServicePath,
    relatedServiceLabel: input.relatedServiceLabel,
    sort_order: input.sort_order ?? maxOrder + 1,
    is_published: input.is_published,
    updated_at: new Date().toISOString(),
  };
  writeJsonAtomic(GUIDES_FILE, [...list, record]);
  return record;
}

export function updateGuide(
  slug: string,
  input: z.infer<typeof guideUpsertSchema>
): ManagedGuideRecord | null {
  const list = readGuides();
  const idx = list.findIndex((g) => g.slug === slug);
  if (idx < 0) return null;
  const existing = list[idx];
  const updated: ManagedGuideRecord = {
    ...existing,
    cluster: input.cluster,
    clusterLabel: input.clusterLabel,
    readTime: input.readTime,
    image: input.image || existing.image,
    imageAlt: {
      en: input.imageAlt.en || input.title.en,
      hi: input.imageAlt.hi || input.title.hi,
    },
    targetMarkets: input.targetMarkets,
    primaryKeyword: input.primaryKeyword || existing.primaryKeyword,
    title: input.title,
    seoTitle: {
      en: input.seoTitle.en || existing.seoTitle.en,
      hi: input.seoTitle.hi || existing.seoTitle.hi,
    },
    seoDescription: {
      en: input.seoDescription.en || existing.seoDescription.en,
      hi: input.seoDescription.hi || existing.seoDescription.hi,
    },
    summary: input.summary,
    sections: input.sections,
    faq: input.faq,
    relatedServicePath: input.relatedServicePath,
    relatedServiceLabel: input.relatedServiceLabel,
    sort_order: input.sort_order ?? existing.sort_order,
    is_published: input.is_published,
    updated_at: new Date().toISOString(),
  };
  list[idx] = updated;
  writeJsonAtomic(GUIDES_FILE, list);
  return updated;
}

export function patchGuidePublish(slug: string, isPublished: boolean): ManagedGuideRecord | null {
  const list = readGuides();
  const idx = list.findIndex((g) => g.slug === slug);
  if (idx < 0) return null;
  const updated: ManagedGuideRecord = {
    ...list[idx],
    is_published: isPublished,
    updated_at: new Date().toISOString(),
  };
  list[idx] = updated;
  writeJsonAtomic(GUIDES_FILE, list);
  return updated;
}

export function deleteGuide(slug: string): boolean {
  const list = readGuides();
  const next = list.filter((g) => g.slug !== slug);
  if (next.length === list.length) return false;
  writeJsonAtomic(GUIDES_FILE, next);
  return true;
}

// ───────────────────────────────────────────────────────────────
// 5. Booking Inquiries / Leads Inbox
// ───────────────────────────────────────────────────────────────

export const leadCreateSchema = z.object({
  refId: z.string().trim().max(40).optional().default(''),
  source: z.enum(['booking', 'contact', 'intro_modal']),
  name: z.string().trim().min(1, 'Name is required.').max(100),
  contact: z.string().trim().min(5, 'Contact info is required.').max(120),
  city: z.string().trim().max(120).optional().default(''),
  serviceLabel: z.string().trim().max(160).optional().default(''),
  modeLabel: z.string().trim().max(100).optional().default(''),
  preferredDate: z.string().trim().max(40).optional().default(''),
  birthDetails: z.string().trim().max(400).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
});

export const leadPatchSchema = z.object({
  status: z.enum(['new', 'contacted', 'booked', 'closed']).optional(),
  notes: z.string().trim().max(2000).optional(),
});

function readLeads(): LeadInquiryRecord[] {
  assertDevelopmentOnly();
  ensureDir(LOCAL_DATA_DIR);
  if (!fs.existsSync(LEADS_FILE)) {
    writeJsonAtomic(LEADS_FILE, []);
    return [];
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
    return Array.isArray(parsed) ? (parsed as LeadInquiryRecord[]) : [];
  } catch {
    throw new Error('Could not read local leads JSON file.');
  }
}

export function getAdminLeads(): LeadInquiryRecord[] {
  return readLeads();
}

export function createLead(input: z.infer<typeof leadCreateSchema>): LeadInquiryRecord {
  const list = readLeads();
  const now = new Date().toISOString();
  const record: LeadInquiryRecord = {
    id: `lead-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    refId: input.refId || `AA-${String(Date.now()).slice(-5)}`,
    source: input.source,
    name: input.name,
    contact: input.contact,
    city: input.city,
    serviceLabel: input.serviceLabel,
    modeLabel: input.modeLabel,
    preferredDate: input.preferredDate,
    birthDetails: input.birthDetails,
    message: input.message,
    status: 'new',
    notes: '',
    created_at: now,
    updated_at: now,
  };
  writeJsonAtomic(LEADS_FILE, [record, ...list].slice(0, 2000));
  return record;
}

export function updateLead(
  id: string,
  patch: z.infer<typeof leadPatchSchema>
): LeadInquiryRecord | null {
  const list = readLeads();
  const idx = list.findIndex((l) => l.id === id);
  if (idx < 0) return null;
  const updated: LeadInquiryRecord = {
    ...list[idx],
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
    updated_at: new Date().toISOString(),
  };
  list[idx] = updated;
  writeJsonAtomic(LEADS_FILE, list);
  return updated;
}

export function deleteLead(id: string): boolean {
  const list = readLeads();
  const next = list.filter((l) => l.id !== id);
  if (next.length === list.length) return false;
  writeJsonAtomic(LEADS_FILE, next);
  return true;
}
