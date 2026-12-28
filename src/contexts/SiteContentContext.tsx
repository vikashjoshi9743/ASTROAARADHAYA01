import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_GUIDES,
  DEFAULT_REVIEWS,
  DEFAULT_SITE_FAQS,
  DEFAULT_SITE_SETTINGS,
  type ManagedCategorizedFaqRecord,
  type ManagedGuideRecord,
  type ManagedReviewRecord,
  type ManagedServiceFaqRecord,
  type SiteSettingsConfig,
} from '@/src/data/siteContentDefaults';
import { setDynamicDailyCutoffIst } from '@/src/lib/dailyWindow';
import {
  fetchPublicFaqs,
  fetchPublicGuides,
  fetchPublicReviews,
  fetchPublicSiteSettings,
} from '@/src/lib/siteContentApi';
import { setDynamicWhatsAppRawNumber } from '@/src/lib/whatsapp';

interface SiteContentContextValue {
  settings: SiteSettingsConfig;
  reviews: ManagedReviewRecord[];
  serviceFaqs: ManagedServiceFaqRecord[];
  categorizedFaqs: ManagedCategorizedFaqRecord[];
  guides: ManagedGuideRecord[];
  loading: boolean;
  refreshSettings: () => Promise<void>;
  refreshReviews: () => Promise<void>;
  refreshFaqs: () => Promise<void>;
  refreshGuides: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  reviews: DEFAULT_REVIEWS,
  serviceFaqs: DEFAULT_SITE_FAQS.serviceFaqs,
  categorizedFaqs: DEFAULT_SITE_FAQS.categorizedFaqs,
  guides: DEFAULT_GUIDES,
  loading: false,
  refreshSettings: async () => {},
  refreshReviews: async () => {},
  refreshFaqs: async () => {},
  refreshGuides: async () => {},
  refreshAll: async () => {},
});

function applyRuntimeSettings(next: SiteSettingsConfig): void {
  setDynamicWhatsAppRawNumber(next.whatsappRawNumber);
  setDynamicDailyCutoffIst(next.cutoffHourIst, next.cutoffMinuteIst);
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettingsConfig>(DEFAULT_SITE_SETTINGS);
  const [reviews, setReviews] = useState<ManagedReviewRecord[]>(DEFAULT_REVIEWS);
  const [serviceFaqs, setServiceFaqs] = useState<ManagedServiceFaqRecord[]>(
    DEFAULT_SITE_FAQS.serviceFaqs
  );
  const [categorizedFaqs, setCategorizedFaqs] = useState<ManagedCategorizedFaqRecord[]>(
    DEFAULT_SITE_FAQS.categorizedFaqs
  );
  const [guides, setGuides] = useState<ManagedGuideRecord[]>(DEFAULT_GUIDES);
  const [loading, setLoading] = useState(import.meta.env.DEV);

  const refreshSettings = useCallback(async () => {
    if (!import.meta.env.DEV) return;
    try {
      const next = await fetchPublicSiteSettings();
      if (next && typeof next === 'object') {
        applyRuntimeSettings(next);
        setSettings(next);
      }
    } catch {
      // Keep current/default settings gracefully
    }
  }, []);

  const refreshReviews = useCallback(async () => {
    if (!import.meta.env.DEV) return;
    try {
      const next = await fetchPublicReviews();
      if (Array.isArray(next)) {
        setReviews(next);
      }
    } catch {
      // Keep current/default reviews gracefully
    }
  }, []);

  const refreshFaqs = useCallback(async () => {
    if (!import.meta.env.DEV) return;
    try {
      const next = await fetchPublicFaqs();
      if (next && Array.isArray(next.serviceFaqs) && Array.isArray(next.categorizedFaqs)) {
        setServiceFaqs(next.serviceFaqs);
        setCategorizedFaqs(next.categorizedFaqs);
      }
    } catch {
      // Keep current/default FAQs gracefully
    }
  }, []);

  const refreshGuides = useCallback(async () => {
    if (!import.meta.env.DEV) return;
    try {
      const next = await fetchPublicGuides();
      if (Array.isArray(next)) {
        setGuides(next);
      }
    } catch {
      // Keep current/default guides gracefully
    }
  }, []);

  const refreshAll = useCallback(async () => {
    if (!import.meta.env.DEV) return;
    await Promise.all([refreshSettings(), refreshReviews(), refreshFaqs(), refreshGuides()]);
  }, [refreshSettings, refreshReviews, refreshFaqs, refreshGuides]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    let active = true;
    (async () => {
      try {
        await refreshAll();
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshAll]);

  const value = useMemo<SiteContentContextValue>(
    () => ({
      settings,
      reviews,
      serviceFaqs,
      categorizedFaqs,
      guides,
      loading,
      refreshSettings,
      refreshReviews,
      refreshFaqs,
      refreshGuides,
      refreshAll,
    }),
    [
      settings,
      reviews,
      serviceFaqs,
      categorizedFaqs,
      guides,
      loading,
      refreshSettings,
      refreshReviews,
      refreshFaqs,
      refreshGuides,
      refreshAll,
    ]
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContentContextValue {
  return useContext(SiteContentContext);
}
