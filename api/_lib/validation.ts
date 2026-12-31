import { z } from 'zod';
import type { FestivalOfferRow } from './db.js';

/**
 * All 13 placements supported by the ASTRO AARADHYA frontend components.
 */
export const FESTIVAL_PLACEMENTS = [
  'strip',
  'home',
  'about',
  'contact',
  'services',
  'freeKundli',
  'loveMatch',
  'panchang',
  'stories',
  'guides',
  'locations',
  'introModal',
  'sideSlideIn',
] as const;

export type FestivalPlacement = (typeof FESTIVAL_PLACEMENTS)[number];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRealCalendarDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

const isoDateSchema = z
  .string()
  .trim()
  .refine(isRealCalendarDate, {
    message: 'Date must be a valid calendar date in YYYY-MM-DD format.',
  });

const optionalNullableString = (max: number) =>
  z
    .string()
    .trim()
    .max(max, { message: `Must be at most ${max} characters.` })
    .transform((v) => (v.length === 0 ? null : v))
    .nullable()
    .optional()
    .transform((v) => (v === undefined ? null : v));

/**
 * Only allow empty/null OR safe https:// URLs (blocks javascript:, data:, http://).
 */
export const safeImageUrlSchema = z
  .string()
  .trim()
  .max(2048, { message: 'Image URL is too long.' })
  .refine(
    (val) => {
      if (val === '') return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Image URL must start with https:// or be left empty.' }
  )
  .transform((val) => (val === '' ? null : val))
  .nullable()
  .optional()
  .transform((val) => (val === undefined ? null : val));

export const placementsSchema = z
  .array(z.enum(FESTIVAL_PLACEMENTS))
  .max(FESTIVAL_PLACEMENTS.length)
  .transform((arr) => Array.from(new Set(arr)))
  .default(['strip', 'home']);

export const isPublishedSchema = z
  .union([z.boolean(), z.literal(0), z.literal(1)])
  .transform((val) => (val === true || val === 1 ? 1 : 0))
  .default(0);

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

export const festivalOfferBaseSchema = z.object({
  festival_name_en: z
    .string()
    .trim()
    .min(1, 'English festival name is required.')
    .max(255, 'English festival name must be at most 255 characters.'),
  festival_name_hi: optionalNullableString(255),
  title_en: optionalNullableString(500),
  title_hi: optionalNullableString(500),
  subtitle_en: optionalNullableString(2000),
  subtitle_hi: optionalNullableString(2000),
  image_url: safeImageUrlSchema,
  start_date: isoDateSchema,
  end_date: isoDateSchema,
  placements: placementsSchema,
  priority: z.coerce.number().int().min(-1000).max(1000).default(0),
  is_published: isPublishedSchema,
});

export const createFestivalOfferSchema = festivalOfferBaseSchema.refine(
  (data) => data.end_date >= data.start_date,
  {
    message: 'end_date must be on or after start_date.',
    path: ['end_date'],
  }
);

export const updateFestivalOfferSchema = festivalOfferBaseSchema.refine(
  (data) => data.end_date >= data.start_date,
  {
    message: 'end_date must be on or after start_date.',
    path: ['end_date'],
  }
);

export const patchPublishSchema = z.object({
  is_published: z
    .union([z.boolean(), z.literal(0), z.literal(1)])
    .transform((val) => (val === true || val === 1 ? 1 : 0)),
});

export const idParamSchema = z
  .union([z.string(), z.number()])
  .transform((val) => String(val).trim())
  .refine((val) => /^[1-9]\d*$/.test(val), {
    message: 'ID must be a positive integer.',
  })
  .transform((val) => Number.parseInt(val, 10))
  .refine((val) => Number.isSafeInteger(val) && val > 0, {
    message: 'ID is out of safe integer range.',
  });

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/webp',
  'image/jpeg',
  'image/png',
]);

export const MAX_IMAGE_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB binary (~4.0 MB base64 JSON, safely below Vercel 4.5 MB limit)
export const MAX_BASE64_UPLOAD_CHARS = 4_200_000;

export function validateUploadFile(mimeType: string | undefined, sizeBytes: number): {
  ok: boolean;
  error?: string;
} {
  if (!mimeType || !ALLOWED_IMAGE_MIME_TYPES.has(mimeType.toLowerCase())) {
    return {
      ok: false,
      error: 'Only WebP, JPEG, or PNG images are allowed.',
    };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, error: 'Image file is empty.' };
  }
  if (sizeBytes > MAX_IMAGE_UPLOAD_BYTES) {
    return {
      ok: false,
      error: 'Image size must be 3 MB or smaller.',
    };
  }
  return { ok: true };
}

/**
 * Formats a MySQL/TiDB DATE value safely as YYYY-MM-DD.
 */
export function normalizeDateValue(value: string | Date): string {
  if (typeof value === 'string') {
    return value.slice(0, 10);
  }
  return value.toISOString().slice(0, 10);
}

/**
 * Safely parses `placements` JSON from TiDB into a validated FestivalPlacement array.
 */
export function parsePlacementsColumn(
  raw: string | string[] | null
): FestivalPlacement[] {
  if (!raw) return [];
  let list: unknown = raw;
  if (typeof raw === 'string') {
    try {
      list = JSON.parse(raw);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(list)) return [];
  const validSet = new Set<string>(FESTIVAL_PLACEMENTS);
  return Array.from(
    new Set(
      list.filter(
        (item): item is FestivalPlacement =>
          typeof item === 'string' && validSet.has(item)
      )
    )
  );
}

export interface ApiFestivalOffer {
  id: number;
  festival_name_en: string;
  festival_name_hi: string | null;
  title_en: string | null;
  title_hi: string | null;
  subtitle_en: string | null;
  subtitle_hi: string | null;
  image_url: string | null;
  start_date: string;
  end_date: string;
  placements: FestivalPlacement[];
  priority: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Maps a raw TiDB `festival_offers` row into a clean JSON API response object.
 */
export function mapFestivalRowToApi(row: FestivalOfferRow): ApiFestivalOffer {
  return {
    id: Number(row.id),
    festival_name_en: row.festival_name_en,
    festival_name_hi: row.festival_name_hi ?? null,
    title_en: row.title_en ?? null,
    title_hi: row.title_hi ?? null,
    subtitle_en: row.subtitle_en ?? null,
    subtitle_hi: row.subtitle_hi ?? null,
    image_url: row.image_url ?? null,
    start_date: normalizeDateValue(row.start_date),
    end_date: normalizeDateValue(row.end_date),
    placements: parsePlacementsColumn(row.placements),
    priority: Number(row.priority ?? 0),
    is_published: Number(row.is_published) === 1,
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at ?? ''),
    updated_at:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at ?? ''),
  };
}

export type CreateFestivalOfferInput = z.infer<typeof createFestivalOfferSchema>;
export type UpdateFestivalOfferInput = z.infer<typeof updateFestivalOfferSchema>;

// ── Shared Content Validation Schemas (FAQs, Guides, Site Settings) ──

const bilingualTextSchema = (maxLen: number) =>
  z.object({
    en: z.string().trim().max(maxLen),
    hi: z.string().trim().max(maxLen),
  });

export const faqUpsertSchema = z.object({
  faqType: z.enum(['service', 'categorized']).optional(),
  category: z.string().trim().max(80).optional(),
  question: bilingualTextSchema(600).refine(
    (q) => q.en.length > 0 || q.hi.length > 0,
    { message: 'Question is required in at least one language.' }
  ),
  answer: bilingualTextSchema(4000).refine(
    (a) => a.en.length > 0 || a.hi.length > 0,
    { message: 'Answer is required in at least one language.' }
  ),
  sort_order: z.coerce.number().int().min(-1000).max(10000).optional(),
  sortOrder: z.coerce.number().int().min(-1000).max(10000).optional(),
  is_active: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const faqPatchSchema = z.object({
  is_active: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const guideUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1, 'Slug is required.')
    .max(120)
    .regex(/^[a-z0-9][a-z0-9-]*$/i, 'Slug may only contain letters, numbers, and hyphens.')
    .optional(),
  title: bilingualTextSchema(300).refine(
    (t) => t.en.length > 0 || t.hi.length > 0,
    { message: 'Title is required in at least one language.' }
  ),
  summary: bilingualTextSchema(1000).optional().default({ en: '', hi: '' }),
  content: bilingualTextSchema(30000).optional().default({ en: '', hi: '' }),
  imageUrl: z.string().trim().max(2048).optional().default(''),
  image_url: z.string().trim().max(2048).optional(),
  is_published: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const guidePatchSchema = z.object({
  is_published: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const siteSettingsSchema = z
  .object({
    whatsappDisplayPhone: z.string().trim().min(5).max(32).optional(),
    whatsappRawNumber: z
      .string()
      .trim()
      .regex(/^\d{8,15}$/, 'WhatsApp raw number must be 8 to 15 digits.')
      .optional(),
    contactEmail: z.string().trim().email('Please provide a valid contact email.').max(255).optional(),
    cutoffHourIst: z.coerce.number().int().min(0).max(23).optional(),
    cutoffMinuteIst: z.coerce.number().int().min(0).max(59).optional(),
  })
  .passthrough();

// ── Services Catalog Validation Schemas ──

const optionalBilingualSchema = (maxLen: number) =>
  z
    .object({
      en: z.string().trim().max(maxLen).optional().default(''),
      hi: z.string().trim().max(maxLen).optional().default(''),
    })
    .optional();

export const serviceCategoryUpsertSchema = z.object({
  id: z.string().trim().max(80).optional(),
  title: bilingualTextSchema(200).refine(
    (t) => t.en.length > 0,
    { message: 'Category English title is required.' }
  ),
  shortTab: optionalBilingualSchema(120),
  short_tab: optionalBilingualSchema(120),
  tagline: optionalBilingualSchema(400),
  description: optionalBilingualSchema(2000),
  photo: z.string().trim().max(2048).optional().default(''),
  photoAlt: optionalBilingualSchema(300),
  photo_alt: optionalBilingualSchema(300),
  idealFor: optionalBilingualSchema(500),
  ideal_for: optionalBilingualSchema(500),
  bookingServiceId: z.string().trim().max(80).optional(),
  booking_service_id: z.string().trim().max(80).optional(),
  sort_order: z.coerce.number().int().min(-1000).max(10000).optional().default(0),
  is_active: z.boolean().optional().default(true),
});

export const serviceItemUpsertSchema = z
  .object({
    id: z.string().trim().max(80).optional(),
    category_id: z.string().trim().max(80).optional(),
    categoryId: z.string().trim().max(80).optional(),
    title: bilingualTextSchema(200).refine(
      (t) => t.en.length > 0,
      { message: 'Service English title is required.' }
    ),
    summary: optionalBilingualSchema(1200),
    chartFocus: optionalBilingualSchema(400),
    chart_focus: optionalBilingualSchema(400),
    photo: z.string().trim().max(2048).optional().default(''),
    bookingServiceId: z.string().trim().max(80).optional(),
    booking_service_id: z.string().trim().max(80).optional(),
    sort_order: z.coerce.number().int().min(-1000).max(10000).optional().default(0),
    is_active: z.boolean().optional().default(true),
  })
  .refine(
    (d) => Boolean((d.category_id && d.category_id.length > 0) || (d.categoryId && d.categoryId.length > 0)),
    { message: 'Category is required.', path: ['category_id'] }
  );

export const serviceActivePatchSchema = z.object({
  is_active: z.boolean(),
});
