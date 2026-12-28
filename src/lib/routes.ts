import type { RouteKey } from '@/src/types/i18n';

export const ROUTES: Record<RouteKey, string> = {
  home: '/',
  about: '/about',
  services: '/services',
  freeKundli: '/free-kundli',
  loveMatch: '/love-compatibility',
  stories: '/stories',
  guides: '/guides',
  privacyFaq: '/privacy-faq',
  privacyPolicy: '/privacy-policy',
  terms: '/terms',
  booking: '/booking',
  contact: '/contact',
  india: '/india',
  uk: '/uk',
  canada: '/canada',
  australia: '/australia',
  usa: '/usa',
  uae: '/uae',
  locations: '/locations',
  universe: '/universe',
  navagraha: '/navagraha',
  rashis: '/rashis',
  nakshatra: '/nakshatra',
  sanatan: '/sanatan',
  panchang: '/panchang',
};

export const HI_PREFIX = '/hi';

/**
 * Phase 1 English base paths that have active crawlable `/hi` counterparts.
 * Guide detail pages (`/guides/:slug`) are matched separately in `hasHindiRoute`.
 */
export const PHASE_1_HI_EXACT_PATHS: ReadonlySet<string> = new Set([
  ROUTES.home,
  ROUTES.about,
  ROUTES.services,
  ROUTES.freeKundli,
  ROUTES.booking,
  ROUTES.contact,
  ROUTES.loveMatch,
  ROUTES.stories,
  ROUTES.guides,
  ROUTES.privacyFaq,
  ROUTES.privacyPolicy,
]);

function splitPathParts(pathOrUrl: string): {
  pathname: string;
  search: string;
  hash: string;
} {
  const hashIndex = pathOrUrl.indexOf('#');
  const hash = hashIndex >= 0 ? pathOrUrl.slice(hashIndex) : '';
  const withoutHash = hashIndex >= 0 ? pathOrUrl.slice(0, hashIndex) : pathOrUrl;
  const searchIndex = withoutHash.indexOf('?');
  const search = searchIndex >= 0 ? withoutHash.slice(searchIndex) : '';
  const pathname = searchIndex >= 0 ? withoutHash.slice(0, searchIndex) : withoutHash;
  return { pathname: pathname || '/', search, hash };
}

/** Normalize a pathname by removing trailing slashes except on root `/`. */
export function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();
  if (!trimmed || trimmed === '/') {
    return '/';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '') || '/';
}

/** Returns true if the pathname is `/hi` or nested under `/hi/`. */
export function isHindiPath(pathname: string): boolean {
  const normalized = normalizePathname(splitPathParts(pathname).pathname);
  return normalized === HI_PREFIX || normalized.startsWith(`${HI_PREFIX}/`);
}

/** Strip a leading `/hi` locale prefix and return the normalized English base path. */
export function stripLocalePrefix(pathname: string): string {
  const normalized = normalizePathname(splitPathParts(pathname).pathname);
  if (normalized === HI_PREFIX) {
    return '/';
  }
  if (normalized.startsWith(`${HI_PREFIX}/`)) {
    return normalized.slice(HI_PREFIX.length) || '/';
  }
  return normalized;
}

/** Returns true if the given route has a crawlable Phase 1 `/hi` counterpart. */
export function hasHindiRoute(pathOrPathname: string): boolean {
  const basePath = stripLocalePrefix(pathOrPathname);
  if (PHASE_1_HI_EXACT_PATHS.has(basePath)) {
    return true;
  }
  return /^\/guides\/[^/]+$/.test(basePath);
}

/**
 * Map an internal path (preserving `?query` and `#hash`) to its English or Hindi URL.
 * External URLs and routes without a Phase 1 `/hi` counterpart are returned safely.
 */
export function localizePath(path: string, lang: 'en' | 'hi'): string {
  if (/^(https?:|mailto:|tel:)/i.test(path)) {
    return path;
  }
  const { pathname, search, hash } = splitPathParts(path);
  const basePath = stripLocalePrefix(pathname);
  if (lang === 'hi' && hasHindiRoute(basePath)) {
    const localized = basePath === '/' ? HI_PREFIX : `${HI_PREFIX}${basePath}`;
    return `${localized}${search}${hash}`;
  }
  return `${basePath}${search}${hash}`;
}

/** Build reciprocal `en` / `hi` / `x-default` hreflang alternates for a Phase 1 route pair. */
export function buildLanguagePairHreflangs(
  enPath: string
): { hreflang: string; path: string }[] {
  const basePath = stripLocalePrefix(enPath);
  if (!hasHindiRoute(basePath)) {
    return [];
  }
  const hiPath = basePath === '/' ? HI_PREFIX : `${HI_PREFIX}${basePath}`;
  return [
    { hreflang: 'en', path: basePath },
    { hreflang: 'hi', path: hiPath },
    { hreflang: 'x-default', path: basePath },
  ];
}
