import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  DEFAULT_SITE_BANNERS,
  type AnnouncementStripConfig,
  type HomeCarouselSlideRecord,
  type HomeHeroConfig,
  type PageTopBannerRecord,
  type SiteBannersConfig,
  type TopBannerPageKey,
} from '../src/data/siteBannersDefault.js';
import { assertDevelopmentOnly, LOCAL_DATA_DIR } from './localFestivalStore.js';

const BANNERS_FILE = path.resolve(LOCAL_DATA_DIR, 'banners.json');

export const TOP_BANNER_PAGE_KEYS = [
  'about',
  'contact',
  'booking',
  'loveMatch',
  'stories',
  'services',
  'freeKundli',
  'panchang',
  'guides',
  'locations',
  'sanatan',
] as const;

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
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

/**
 * Strictly allows:
 * - empty string
 * - /images/<safe>.(webp|jpg|jpeg|png)
 * - /src/assets/images/<safe>.(webp|jpg|jpeg|png)
 * - /api/local-uploads/<safe>.(webp|jpg|jpeg|png)
 * - https://...
 */
export const safeBannerImageUrlSchema = z
  .string()
  .trim()
  .max(2048, 'Image URL is too long.')
  .refine(
    (val) => {
      if (val === '') return true;
      if (/^\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val)) {
        return !val.includes('..');
      }
      if (/^\/src\/assets\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val)) {
        return !val.includes('..');
      }
      if (/^\/api\/local-uploads\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(val)) {
        return !val.includes('..');
      }
      try {
        return new URL(val).protocol === 'https:';
      } catch {
        return false;
      }
    },
    {
      message:
        'Image must be an https:// URL, /images/ path, /src/assets/images/ path, or local upload.',
    }
  )
  .default('');

export const safeLinkTargetSchema = z
  .string()
  .trim()
  .max(512, 'Link target is too long.')
  .refine(
    (val) => {
      if (val === '') return true;
      if (/^#[a-z0-9][a-z0-9-_]*$/i.test(val)) return true;
      if (val.startsWith('/') && !val.startsWith('//')) return true;
      try {
        return new URL(val).protocol === 'https:';
      } catch {
        return false;
      }
    },
    {
      message: 'Link must be a relative path (/booking), anchor (#section), or https:// URL.',
    }
  )
  .default('/booking');

export const pageBannerKeySchema = z.enum(TOP_BANNER_PAGE_KEYS);

export const pageBannerUpdateSchema = z.object({
  imageUrl: safeBannerImageUrlSchema,
  alt: localizedOptional(320),
  ariaLabel: localizedOptional(320),
  linkTarget: safeLinkTargetSchema,
  linkAriaLabel: localizedOptional(320),
  is_active: z.boolean(),
});

export const announcementStripUpdateSchema = z.object({
  text: localizedRequired(240, 'Strip text'),
  ctaLabel: localizedRequired(80, 'Strip CTA'),
  noteEn: z.string().trim().max(300).default(''),
  is_active: z.boolean(),
});

const heroHeadlinePairSchema = z.object({
  lead: z.string().trim().min(1, 'Headline lead is required.').max(120),
  accent: z.string().trim().min(1, 'Headline accent is required.').max(120),
});

export const homeHeroUpdateSchema = z.object({
  kicker: localizedRequired(160, 'Hero kicker'),
  headlines: z.object({
    en: z.array(heroHeadlinePairSchema).min(1).max(16),
    hi: z.array(heroHeadlinePairSchema).min(1).max(16),
  }),
  rotationMs: z.coerce.number().int().min(1000).max(15000),
  subtitleLead: localizedRequired(220, 'Hero lead line'),
  subtitleBody: localizedRequired(800, 'Hero body'),
  subtitleSignature: localizedOptional(200),
  primaryCtaLabel: localizedRequired(80, 'Primary button'),
  secondaryCtaLabel: localizedRequired(80, 'Secondary button'),
  trustCaption: localizedOptional(160),
  desktopImageUrl: safeBannerImageUrlSchema,
  mobileImageUrl: safeBannerImageUrlSchema,
  imageAlt: localizedOptional(320),
});

export const carouselIntervalSchema = z.object({
  carouselIntervalMs: z.coerce.number().int().min(800).max(15000),
});

const slideHighlightSchema = z.object({
  iconKey: z.string().trim().min(1).max(60).default('Sparkles'),
  label: localizedRequired(100, 'Highlight label'),
});

export const homeSlideCreateSchema = z.object({
  id: z.string().trim().max(80).optional(),
  iconKey: z.string().trim().min(1).max(60).default('Sparkles'),
  tabLabel: localizedRequired(80, 'Tab label'),
  kicker: localizedOptional(160),
  headline: localizedRequired(240, 'Slide headline'),
  subline: localizedOptional(500),
  highlights: z.array(slideHighlightSchema).max(3).default([]),
  imageSrc: safeBannerImageUrlSchema,
  imageAlt: localizedOptional(320),
  exploreTo: safeLinkTargetSchema,
  exploreLabel: localizedOptional(80),
  waMessage: localizedOptional(500),
  sort_order: z.coerce.number().int().min(0).max(9999).optional(),
  is_active: z.boolean().default(true),
});

export const homeSlideUpdateSchema = homeSlideCreateSchema.omit({ id: true });

export const slideIdSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine((v) => SLUG_RE.test(v), {
    message: 'Slide ID must contain lowercase letters, numbers, and hyphens only.',
  });

export const patchSlideActiveSchema = z.object({
  is_active: z.boolean(),
});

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

function cloneDefaultBanners(): SiteBannersConfig {
  return JSON.parse(JSON.stringify(DEFAULT_SITE_BANNERS)) as SiteBannersConfig;
}

function sortSlides(slides: HomeCarouselSlideRecord[]): HomeCarouselSlideRecord[] {
  return [...slides].sort((a, b) => {
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    return a.id.localeCompare(b.id);
  });
}

function ensureAllPageSlots(existing: PageTopBannerRecord[]): PageTopBannerRecord[] {
  const byKey = new Map(existing.map((b) => [b.pageKey, b]));
  return DEFAULT_SITE_BANNERS.pageBanners.map((def) => byKey.get(def.pageKey) ?? { ...def });
}

function readBannersFile(): SiteBannersConfig {
  assertDevelopmentOnly();
  ensureDir(LOCAL_DATA_DIR);
  if (!fs.existsSync(BANNERS_FILE)) {
    const seed = cloneDefaultBanners();
    seed.updated_at = new Date().toISOString();
    writeJsonAtomic(BANNERS_FILE, seed);
    return seed;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(BANNERS_FILE, 'utf8')) as Partial<SiteBannersConfig>;
    return {
      version: Number(parsed.version) || 1,
      updated_at: String(parsed.updated_at || new Date().toISOString()),
      announcementStrip: parsed.announcementStrip ?? DEFAULT_SITE_BANNERS.announcementStrip,
      homeHero: parsed.homeHero ?? DEFAULT_SITE_BANNERS.homeHero,
      carouselIntervalMs: Number(parsed.carouselIntervalMs) || 1500,
      pageBanners: ensureAllPageSlots(Array.isArray(parsed.pageBanners) ? parsed.pageBanners : []),
      homeSlides: sortSlides(
        Array.isArray(parsed.homeSlides) ? parsed.homeSlides : DEFAULT_SITE_BANNERS.homeSlides
      ),
    };
  } catch {
    throw new Error('Could not read local banners JSON file.');
  }
}

export function getBannersForPublic(): SiteBannersConfig {
  const store = readBannersFile();
  return {
    ...store,
    pageBanners: store.pageBanners.filter((b) => b.is_active && b.imageUrl.trim().length > 0),
    homeSlides: sortSlides(store.homeSlides.filter((s) => s.is_active)),
  };
}

export function getBannersForAdmin(): SiteBannersConfig {
  return readBannersFile();
}

export function updatePageTopBanner(
  pageKey: TopBannerPageKey,
  input: z.infer<typeof pageBannerUpdateSchema>
): PageTopBannerRecord | null {
  const store = readBannersFile();
  const idx = store.pageBanners.findIndex((b) => b.pageKey === pageKey);
  if (idx < 0) return null;

  const existing = store.pageBanners[idx];
  const updated: PageTopBannerRecord = {
    ...existing,
    imageUrl: input.imageUrl,
    alt: {
      en: input.alt.en || existing.alt.en,
      hi: input.alt.hi || existing.alt.hi,
    },
    ariaLabel: {
      en: input.ariaLabel.en || existing.ariaLabel.en,
      hi: input.ariaLabel.hi || existing.ariaLabel.hi,
    },
    linkTarget: input.linkTarget || existing.linkTarget,
    linkAriaLabel: {
      en: input.linkAriaLabel.en || existing.linkAriaLabel.en,
      hi: input.linkAriaLabel.hi || existing.linkAriaLabel.hi,
    },
    is_active: input.is_active,
  };
  store.pageBanners[idx] = updated;
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(BANNERS_FILE, store);
  return updated;
}

export function updateAnnouncementStrip(
  input: z.infer<typeof announcementStripUpdateSchema>
): AnnouncementStripConfig {
  const store = readBannersFile();
  store.announcementStrip = {
    text: input.text,
    ctaLabel: input.ctaLabel,
    noteEn: input.noteEn,
    is_active: input.is_active,
  };
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(BANNERS_FILE, store);
  return store.announcementStrip;
}

export function updateHomeHero(input: z.infer<typeof homeHeroUpdateSchema>): HomeHeroConfig {
  const store = readBannersFile();
  store.homeHero = {
    ...store.homeHero,
    kicker: input.kicker,
    headlines: input.headlines,
    rotationMs: input.rotationMs,
    subtitleLead: input.subtitleLead,
    subtitleBody: input.subtitleBody,
    subtitleSignature: {
      en: input.subtitleSignature.en || store.homeHero.subtitleSignature.en,
      hi: input.subtitleSignature.hi || store.homeHero.subtitleSignature.hi,
    },
    primaryCtaLabel: input.primaryCtaLabel,
    secondaryCtaLabel: input.secondaryCtaLabel,
    trustCaption: {
      en: input.trustCaption.en || store.homeHero.trustCaption.en,
      hi: input.trustCaption.hi || store.homeHero.trustCaption.hi,
    },
    desktopImageUrl: input.desktopImageUrl || store.homeHero.desktopImageUrl,
    mobileImageUrl: input.mobileImageUrl || store.homeHero.mobileImageUrl,
    imageAlt: {
      en: input.imageAlt.en || store.homeHero.imageAlt.en,
      hi: input.imageAlt.hi || store.homeHero.imageAlt.hi,
    },
  };
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(BANNERS_FILE, store);
  return store.homeHero;
}

export function updateCarouselInterval(intervalMs: number): number {
  const store = readBannersFile();
  store.carouselIntervalMs = intervalMs;
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(BANNERS_FILE, store);
  return store.carouselIntervalMs;
}

export function createHomeSlide(
  input: z.infer<typeof homeSlideCreateSchema>
): HomeCarouselSlideRecord {
  const store = readBannersFile();
  const existingIds = new Set(store.homeSlides.map((s) => s.id));
  let id = input.id && input.id.trim() ? normalizeSlug(input.id) : normalizeSlug(input.tabLabel.en);
  if (!id || !SLUG_RE.test(id)) id = 'home-slide';
  if (input.id && input.id.trim() && existingIds.has(id)) {
    throw new Error('DUPLICATE_ID');
  }
  let uniqueId = id;
  let n = 2;
  while (existingIds.has(uniqueId)) {
    uniqueId = `${id}-${n}`;
    n += 1;
  }

  const maxOrder = store.homeSlides.reduce((m, s) => Math.max(m, s.sort_order), -1);
  const record: HomeCarouselSlideRecord = {
    id: uniqueId,
    iconKey: input.iconKey || 'Sparkles',
    tabLabel: input.tabLabel,
    kicker: {
      en: input.kicker.en || input.tabLabel.en,
      hi: input.kicker.hi || input.tabLabel.hi,
    },
    headline: input.headline,
    subline: input.subline,
    highlights: input.highlights.length > 0
      ? input.highlights.slice(0, 3)
      : [
          { iconKey: 'Orbit', label: { en: 'Vedic Birth Chart', hi: 'वैदिक जन्म कुंडली' } },
          { iconKey: 'Lock', label: { en: '100% Private Space', hi: '100% गोपनीय संवाद' } },
          { iconKey: 'Sun', label: { en: 'Calm, Fear-Free Advice', hi: 'सरल व भय-मुक्त सलाह' } },
        ],
    imageSrc: input.imageSrc || '/src/assets/images/astrology_kundli_reading_1797829809676.webp',
    imageAlt: {
      en: input.imageAlt.en || input.tabLabel.en,
      hi: input.imageAlt.hi || input.tabLabel.hi,
    },
    exploreTo: input.exploreTo || '/booking',
    exploreLabel: {
      en: input.exploreLabel.en || 'Explore Guidance',
      hi: input.exploreLabel.hi || 'मार्गदर्शन देखें',
    },
    waMessage: {
      en:
        input.waMessage.en ||
        `Namaste Aaradhya Ji, I would like private guidance on ${input.tabLabel.en}.`,
      hi:
        input.waMessage.hi ||
        `नमस्ते आराध्या जी, मुझे ${input.tabLabel.hi} पर गोपनीय मार्गदर्शन चाहिए।`,
    },
    sort_order: input.sort_order ?? maxOrder + 1,
    is_active: input.is_active ?? true,
  };

  store.homeSlides.push(record);
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(BANNERS_FILE, store);
  return record;
}

export function updateHomeSlide(
  id: string,
  input: z.infer<typeof homeSlideUpdateSchema>
): HomeCarouselSlideRecord | null {
  const store = readBannersFile();
  const idx = store.homeSlides.findIndex((s) => s.id === id);
  if (idx < 0) return null;

  const existing = store.homeSlides[idx];
  const updated: HomeCarouselSlideRecord = {
    ...existing,
    iconKey: input.iconKey || existing.iconKey,
    tabLabel: input.tabLabel,
    kicker: {
      en: input.kicker.en || input.tabLabel.en,
      hi: input.kicker.hi || input.tabLabel.hi,
    },
    headline: input.headline,
    subline: input.subline,
    highlights: input.highlights.length > 0 ? input.highlights.slice(0, 3) : existing.highlights,
    imageSrc: input.imageSrc || existing.imageSrc,
    imageAlt: {
      en: input.imageAlt.en || input.tabLabel.en,
      hi: input.imageAlt.hi || input.tabLabel.hi,
    },
    exploreTo: input.exploreTo || existing.exploreTo,
    exploreLabel: {
      en: input.exploreLabel.en || existing.exploreLabel.en,
      hi: input.exploreLabel.hi || existing.exploreLabel.hi,
    },
    waMessage: {
      en: input.waMessage.en || existing.waMessage.en,
      hi: input.waMessage.hi || existing.waMessage.hi,
    },
    sort_order: input.sort_order ?? existing.sort_order,
    is_active: input.is_active ?? existing.is_active,
  };

  store.homeSlides[idx] = updated;
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(BANNERS_FILE, store);
  return updated;
}

export function toggleHomeSlideActive(
  id: string,
  isActive: boolean
): HomeCarouselSlideRecord | null {
  const store = readBannersFile();
  const idx = store.homeSlides.findIndex((s) => s.id === id);
  if (idx < 0) return null;

  const updated: HomeCarouselSlideRecord = {
    ...store.homeSlides[idx],
    is_active: isActive,
  };
  store.homeSlides[idx] = updated;
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(BANNERS_FILE, store);
  return updated;
}

export function deleteHomeSlide(id: string): boolean {
  const store = readBannersFile();
  const next = store.homeSlides.filter((s) => s.id !== id);
  if (next.length === store.homeSlides.length) return false;
  store.homeSlides = next;
  store.updated_at = new Date().toISOString();
  writeJsonAtomic(BANNERS_FILE, store);
  return true;
}
