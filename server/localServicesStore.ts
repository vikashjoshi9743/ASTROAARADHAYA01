import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { MAIN_SERVICE_CATEGORIES } from '../src/data/serviceCategoriesData.js';
import { assertDevelopmentOnly, LOCAL_DATA_DIR } from './localFestivalStore.js';

const SERVICES_FILE = path.resolve(LOCAL_DATA_DIR, 'services.json');

export interface LocalLocalizedText {
  en: string;
  hi: string;
}

export interface LocalSubServiceRecord {
  id: string;
  category_id: string;
  title: LocalLocalizedText;
  summary: LocalLocalizedText;
  chartFocus: LocalLocalizedText;
  photo: string;
  bookingServiceId: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LocalServiceCategoryRecord {
  id: string;
  title: LocalLocalizedText;
  shortTab: LocalLocalizedText;
  tagline: LocalLocalizedText;
  description: LocalLocalizedText;
  photo: string;
  photoAlt: LocalLocalizedText;
  idealFor: LocalLocalizedText;
  bookingServiceId: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LocalServiceCategoryWithItems extends LocalServiceCategoryRecord {
  services: LocalSubServiceRecord[];
}

interface ServicesFileShape {
  version: number;
  categories: LocalServiceCategoryRecord[];
  services: LocalSubServiceRecord[];
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const slugParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine((v) => SLUG_RE.test(v), {
    message: 'ID must contain only lowercase letters, numbers, and hyphens.',
  });

const localizedTextSchema = (enMax: number, hiMax: number, fieldLabel: string) =>
  z.object({
    en: z
      .string()
      .trim()
      .min(1, `${fieldLabel} (English) is required.`)
      .max(enMax, `${fieldLabel} (English) must be at most ${enMax} characters.`),
    hi: z
      .string()
      .trim()
      .min(1, `${fieldLabel} (Hindi) is required.`)
      .max(hiMax, `${fieldLabel} (Hindi) must be at most ${hiMax} characters.`),
  });

const optionalLocalizedTextSchema = (enMax: number, hiMax: number) =>
  z.object({
    en: z.string().trim().max(enMax).default(''),
    hi: z.string().trim().max(hiMax).default(''),
  });

const safeImageUrlSchema = z
  .string()
  .trim()
  .max(2048, { message: 'Image URL is too long.' })
  .refine(
    (val) => {
      if (val === '') return true;
      if (/^\/api\/local-uploads\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val)) {
        return !val.includes('..');
      }
      if (/^\/src\/assets\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val)) {
        return !val.includes('..');
      }
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    {
      message:
        'Image URL must be an https:// URL, a local upload path, or a built-in /src/assets/images/ path.',
    }
  )
  .default('');

export const categoryCreateSchema = z.object({
  id: z.string().trim().max(80).optional(),
  title: localizedTextSchema(160, 200, 'Category title'),
  shortTab: optionalLocalizedTextSchema(60, 80).optional(),
  tagline: optionalLocalizedTextSchema(240, 320).optional(),
  description: optionalLocalizedTextSchema(1200, 1600).optional(),
  photo: safeImageUrlSchema,
  photoAlt: optionalLocalizedTextSchema(240, 320).optional(),
  idealFor: optionalLocalizedTextSchema(280, 360).optional(),
  bookingServiceId: z.string().trim().max(80).optional(),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().default(true),
});

export const categoryUpdateSchema = z.object({
  title: localizedTextSchema(160, 200, 'Category title'),
  shortTab: optionalLocalizedTextSchema(60, 80).optional(),
  tagline: optionalLocalizedTextSchema(240, 320).optional(),
  description: optionalLocalizedTextSchema(1200, 1600).optional(),
  photo: safeImageUrlSchema,
  photoAlt: optionalLocalizedTextSchema(240, 320).optional(),
  idealFor: optionalLocalizedTextSchema(280, 360).optional(),
  bookingServiceId: z.string().trim().max(80).optional(),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().optional(),
});

export const serviceCreateSchema = z.object({
  id: z.string().trim().max(80).optional(),
  category_id: slugParamSchema,
  title: localizedTextSchema(160, 200, 'Service title'),
  summary: optionalLocalizedTextSchema(1000, 1400).optional(),
  chartFocus: optionalLocalizedTextSchema(240, 320).optional(),
  photo: safeImageUrlSchema,
  bookingServiceId: z.string().trim().max(80).optional(),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().default(true),
});

export const serviceUpdateSchema = z.object({
  category_id: slugParamSchema.optional(),
  title: localizedTextSchema(160, 200, 'Service title'),
  summary: optionalLocalizedTextSchema(1000, 1400).optional(),
  chartFocus: optionalLocalizedTextSchema(240, 320).optional(),
  photo: safeImageUrlSchema,
  bookingServiceId: z.string().trim().max(80).optional(),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().optional(),
});

export const patchActiveSchema = z.object({
  is_active: z.boolean(),
});

export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>;
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;
export type ServiceCreateInput = z.infer<typeof serviceCreateSchema>;
export type ServiceUpdateInput = z.infer<typeof serviceUpdateSchema>;

const DEFAULT_FALLBACK_PHOTO = '/src/assets/images/astrology_kundli_reading_1797829809676.webp';

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function writeJsonAtomic(filePath: string, data: unknown): void {
  assertDevelopmentOnly();
  ensureDir(path.dirname(filePath));
  const tmpPath = `${filePath}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function createInitialSeed(): ServicesFileShape {
  const nowIso = new Date().toISOString();
  const categories: LocalServiceCategoryRecord[] = [];
  const services: LocalSubServiceRecord[] = [];

  MAIN_SERVICE_CATEGORIES.forEach((cat, catIdx) => {
    categories.push({
      id: cat.id,
      title: { en: cat.title.en, hi: cat.title.hi },
      shortTab: { en: cat.shortTab.en, hi: cat.shortTab.hi },
      tagline: { en: cat.tagline.en, hi: cat.tagline.hi },
      description: { en: cat.description.en, hi: cat.description.hi },
      photo: cat.photo,
      photoAlt: { en: cat.photoAlt.en, hi: cat.photoAlt.hi },
      idealFor: { en: cat.idealFor.en, hi: cat.idealFor.hi },
      bookingServiceId: cat.bookingServiceId,
      sort_order: catIdx,
      is_active: true,
      created_at: nowIso,
      updated_at: nowIso,
    });

    cat.services.forEach((sub, subIdx) => {
      services.push({
        id: sub.id,
        category_id: cat.id,
        title: { en: sub.title.en, hi: sub.title.hi },
        summary: { en: sub.summary.en, hi: sub.summary.hi },
        chartFocus: { en: sub.chartFocus.en, hi: sub.chartFocus.hi },
        photo: sub.photo,
        bookingServiceId: sub.bookingServiceId,
        sort_order: subIdx,
        is_active: true,
        created_at: nowIso,
        updated_at: nowIso,
      });
    });
  });

  return { version: 1, categories, services };
}

function readServicesFile(): ServicesFileShape {
  assertDevelopmentOnly();
  ensureDir(LOCAL_DATA_DIR);
  if (!fs.existsSync(SERVICES_FILE)) {
    const seed = createInitialSeed();
    writeJsonAtomic(SERVICES_FILE, seed);
    return seed;
  }

  try {
    const raw = fs.readFileSync(SERVICES_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ServicesFileShape>;
    const categories = Array.isArray(parsed.categories) ? parsed.categories : [];
    const services = Array.isArray(parsed.services) ? parsed.services : [];
    return {
      version: Number(parsed.version) || 1,
      categories,
      services,
    };
  } catch {
    throw new Error('Could not read local services JSON file.');
  }
}

function sortByOrderAndTitle<T extends { sort_order: number; title: LocalLocalizedText; id: string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    const titleCmp = a.title.en.localeCompare(b.title.en);
    if (titleCmp !== 0) return titleCmp;
    return a.id.localeCompare(b.id);
  });
}

function ensureUniqueSlug(baseRaw: string, existingIds: Set<string>, fallbackPrefix: string): string {
  const base = normalizeSlug(baseRaw) || fallbackPrefix;
  if (!existingIds.has(base)) return base;
  let counter = 2;
  while (existingIds.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}

export function listServicesForPublic(): LocalServiceCategoryWithItems[] {
  const store = readServicesFile();
  const activeCategories = sortByOrderAndTitle(
    store.categories.filter((c) => c.is_active)
  );
  const servicesByCat = new Map<string, LocalSubServiceRecord[]>();
  for (const srv of store.services) {
    if (!srv.is_active) continue;
    const list = servicesByCat.get(srv.category_id) ?? [];
    list.push(srv);
    servicesByCat.set(srv.category_id, list);
  }
  return activeCategories.map((cat) => ({
    ...cat,
    services: sortByOrderAndTitle(servicesByCat.get(cat.id) ?? []),
  }));
}

export function listServicesForAdmin(): {
  categories: LocalServiceCategoryWithItems[];
  totalCategories: number;
  totalServices: number;
} {
  const store = readServicesFile();
  const sortedCategories = sortByOrderAndTitle(store.categories);
  const servicesByCat = new Map<string, LocalSubServiceRecord[]>();
  for (const srv of store.services) {
    const list = servicesByCat.get(srv.category_id) ?? [];
    list.push(srv);
    servicesByCat.set(srv.category_id, list);
  }
  const categories = sortedCategories.map((cat) => ({
    ...cat,
    services: sortByOrderAndTitle(servicesByCat.get(cat.id) ?? []),
  }));
  return {
    categories,
    totalCategories: store.categories.length,
    totalServices: store.services.length,
  };
}

export function createCategory(input: CategoryCreateInput): LocalServiceCategoryRecord {
  const store = readServicesFile();
  const existingIds = new Set(store.categories.map((c) => c.id));
  const id = input.id && input.id.trim().length > 0
    ? (() => {
        const clean = normalizeSlug(input.id);
        if (!clean || !SLUG_RE.test(clean)) {
          throw new Error('INVALID_SLUG');
        }
        if (existingIds.has(clean)) {
          throw new Error('DUPLICATE_ID');
        }
        return clean;
      })()
    : ensureUniqueSlug(input.title.en, existingIds, 'category');

  const maxOrder = store.categories.reduce((max, c) => Math.max(max, c.sort_order), -1);
  const nowIso = new Date().toISOString();

  const record: LocalServiceCategoryRecord = {
    id,
    title: input.title,
    shortTab: {
      en: input.shortTab?.en || input.title.en,
      hi: input.shortTab?.hi || input.title.hi,
    },
    tagline: {
      en: input.tagline?.en || '',
      hi: input.tagline?.hi || '',
    },
    description: {
      en: input.description?.en || '',
      hi: input.description?.hi || '',
    },
    photo: input.photo || DEFAULT_FALLBACK_PHOTO,
    photoAlt: {
      en: input.photoAlt?.en || input.title.en,
      hi: input.photoAlt?.hi || input.title.hi,
    },
    idealFor: {
      en: input.idealFor?.en || '',
      hi: input.idealFor?.hi || '',
    },
    bookingServiceId: normalizeSlug(input.bookingServiceId || '') || id,
    sort_order: input.sort_order ?? maxOrder + 1,
    is_active: input.is_active ?? true,
    created_at: nowIso,
    updated_at: nowIso,
  };

  store.categories.push(record);
  writeJsonAtomic(SERVICES_FILE, store);
  return record;
}

export function updateCategory(
  id: string,
  input: CategoryUpdateInput
): LocalServiceCategoryRecord | null {
  const store = readServicesFile();
  const idx = store.categories.findIndex((c) => c.id === id);
  if (idx < 0) return null;

  const existing = store.categories[idx];
  const updated: LocalServiceCategoryRecord = {
    ...existing,
    title: input.title,
    shortTab: {
      en: input.shortTab?.en || input.title.en,
      hi: input.shortTab?.hi || input.title.hi,
    },
    tagline: {
      en: input.tagline?.en ?? existing.tagline.en,
      hi: input.tagline?.hi ?? existing.tagline.hi,
    },
    description: {
      en: input.description?.en ?? existing.description.en,
      hi: input.description?.hi ?? existing.description.hi,
    },
    photo: input.photo || existing.photo || DEFAULT_FALLBACK_PHOTO,
    photoAlt: {
      en: input.photoAlt?.en || input.title.en,
      hi: input.photoAlt?.hi || input.title.hi,
    },
    idealFor: {
      en: input.idealFor?.en ?? existing.idealFor.en,
      hi: input.idealFor?.hi ?? existing.idealFor.hi,
    },
    bookingServiceId:
      input.bookingServiceId !== undefined && input.bookingServiceId.trim().length > 0
        ? normalizeSlug(input.bookingServiceId) || existing.bookingServiceId
        : existing.bookingServiceId,
    sort_order: input.sort_order ?? existing.sort_order,
    is_active: input.is_active ?? existing.is_active,
    updated_at: new Date().toISOString(),
  };

  store.categories[idx] = updated;
  writeJsonAtomic(SERVICES_FILE, store);
  return updated;
}

export function toggleCategoryActive(
  id: string,
  isActive: boolean
): LocalServiceCategoryRecord | null {
  const store = readServicesFile();
  const idx = store.categories.findIndex((c) => c.id === id);
  if (idx < 0) return null;

  const updated: LocalServiceCategoryRecord = {
    ...store.categories[idx],
    is_active: isActive,
    updated_at: new Date().toISOString(),
  };
  store.categories[idx] = updated;
  writeJsonAtomic(SERVICES_FILE, store);
  return updated;
}

export function deleteCategory(
  id: string,
  cascade = false
): { deleted: boolean; conflictCount?: number; deletedServicesCount?: number } {
  const store = readServicesFile();
  const exists = store.categories.some((c) => c.id === id);
  if (!exists) return { deleted: false };

  const linkedServices = store.services.filter((s) => s.category_id === id);
  if (linkedServices.length > 0 && !cascade) {
    return { deleted: false, conflictCount: linkedServices.length };
  }

  store.categories = store.categories.filter((c) => c.id !== id);
  store.services = store.services.filter((s) => s.category_id !== id);
  writeJsonAtomic(SERVICES_FILE, store);
  return { deleted: true, deletedServicesCount: linkedServices.length };
}

export function createServiceItem(input: ServiceCreateInput): LocalSubServiceRecord {
  const store = readServicesFile();
  const parentCat = store.categories.find((c) => c.id === input.category_id);
  if (!parentCat) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  const existingIds = new Set(store.services.map((s) => s.id));
  const id = input.id && input.id.trim().length > 0
    ? (() => {
        const clean = normalizeSlug(input.id);
        if (!clean || !SLUG_RE.test(clean)) {
          throw new Error('INVALID_SLUG');
        }
        if (existingIds.has(clean)) {
          throw new Error('DUPLICATE_ID');
        }
        return clean;
      })()
    : ensureUniqueSlug(input.title.en, existingIds, 'service');

  const maxOrder = store.services
    .filter((s) => s.category_id === parentCat.id)
    .reduce((max, s) => Math.max(max, s.sort_order), -1);
  const nowIso = new Date().toISOString();

  const record: LocalSubServiceRecord = {
    id,
    category_id: parentCat.id,
    title: input.title,
    summary: {
      en: input.summary?.en || '',
      hi: input.summary?.hi || '',
    },
    chartFocus: {
      en: input.chartFocus?.en || '',
      hi: input.chartFocus?.hi || '',
    },
    photo: input.photo || parentCat.photo || DEFAULT_FALLBACK_PHOTO,
    bookingServiceId:
      normalizeSlug(input.bookingServiceId || '') || parentCat.bookingServiceId || parentCat.id,
    sort_order: input.sort_order ?? maxOrder + 1,
    is_active: input.is_active ?? true,
    created_at: nowIso,
    updated_at: nowIso,
  };

  store.services.push(record);
  writeJsonAtomic(SERVICES_FILE, store);
  return record;
}

export function updateServiceItem(
  id: string,
  input: ServiceUpdateInput
): LocalSubServiceRecord | null {
  const store = readServicesFile();
  const idx = store.services.findIndex((s) => s.id === id);
  if (idx < 0) return null;

  const existing = store.services[idx];
  const nextCategoryId = input.category_id ?? existing.category_id;
  if (!store.categories.some((c) => c.id === nextCategoryId)) {
    throw new Error('CATEGORY_NOT_FOUND');
  }

  const updated: LocalSubServiceRecord = {
    ...existing,
    category_id: nextCategoryId,
    title: input.title,
    summary: {
      en: input.summary?.en ?? existing.summary.en,
      hi: input.summary?.hi ?? existing.summary.hi,
    },
    chartFocus: {
      en: input.chartFocus?.en ?? existing.chartFocus.en,
      hi: input.chartFocus?.hi ?? existing.chartFocus.hi,
    },
    photo: input.photo || existing.photo || DEFAULT_FALLBACK_PHOTO,
    bookingServiceId:
      input.bookingServiceId !== undefined && input.bookingServiceId.trim().length > 0
        ? normalizeSlug(input.bookingServiceId) || existing.bookingServiceId
        : existing.bookingServiceId,
    sort_order: input.sort_order ?? existing.sort_order,
    is_active: input.is_active ?? existing.is_active,
    updated_at: new Date().toISOString(),
  };

  store.services[idx] = updated;
  writeJsonAtomic(SERVICES_FILE, store);
  return updated;
}

export function toggleServiceItemActive(
  id: string,
  isActive: boolean
): LocalSubServiceRecord | null {
  const store = readServicesFile();
  const idx = store.services.findIndex((s) => s.id === id);
  if (idx < 0) return null;

  const updated: LocalSubServiceRecord = {
    ...store.services[idx],
    is_active: isActive,
    updated_at: new Date().toISOString(),
  };
  store.services[idx] = updated;
  writeJsonAtomic(SERVICES_FILE, store);
  return updated;
}

export function deleteServiceItem(id: string): boolean {
  const store = readServicesFile();
  const next = store.services.filter((s) => s.id !== id);
  if (next.length === store.services.length) return false;

  store.services = next;
  writeJsonAtomic(SERVICES_FILE, store);
  return true;
}
