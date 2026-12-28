import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useSiteBanners } from '@/src/contexts/SiteBannersContext';
import type {
  AnnouncementStripConfig,
  HomeCarouselSlideRecord,
  HomeHeroConfig,
  PageTopBannerRecord,
} from '@/src/data/siteBannersDefault';
import { useDialogAccessibility } from '@/src/hooks/useDialogAccessibility';
import {
  createAdminSlide,
  deleteAdminSlide,
  fetchAdminBanners,
  saveAnnouncementStrip,
  saveCarouselInterval,
  saveHomeHero,
  savePageTopBanner,
  toggleAdminSlideActive,
  updateAdminSlide,
  type HomeSlidePayload,
} from '@/src/lib/bannersApi';
import { uploadFestivalImage } from '@/src/lib/festivalsApi';

interface AdminBannersManagerProps {
  onUnauthorized: () => void;
}

type BannerSubTab = 'pages' | 'hero' | 'slides';

const ICON_OPTIONS = [
  'Heart',
  'MoonStar',
  'HeartCrack',
  'RefreshCw',
  'Feather',
  'ShieldAlert',
  'HeartHandshake',
  'Star',
  'Globe',
  'CalendarHeart',
  'Clock',
  'Gem',
  'Scale',
  'Compass',
  'TrendingUp',
  'Home',
  'Sparkles',
  'Sun',
  'Flower2',
  'Users',
  'Eye',
  'Orbit',
  'Lock',
  'ShieldCheck',
  'Sprout',
];

function isSafePreviewUrl(value: string): boolean {
  const v = value.trim();
  if (!v) return false;
  if (/^\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(v)) return !v.includes('..');
  if (/^\/src\/assets\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(v)) {
    return !v.includes('..');
  }
  if (/^\/api\/local-uploads\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(v)) {
    return !v.includes('..');
  }
  try {
    return new URL(v).protocol === 'https:';
  } catch {
    return false;
  }
}

function createEmptySlide(nextOrder: number): HomeSlidePayload {
  return {
    id: '',
    iconKey: 'Sparkles',
    tabLabel: { en: '', hi: '' },
    kicker: { en: '', hi: '' },
    headline: { en: '', hi: '' },
    subline: { en: '', hi: '' },
    highlights: [
      { iconKey: 'Orbit', label: { en: 'Vedic Birth Chart', hi: 'वैदिक जन्म कुंडली' } },
      { iconKey: 'Lock', label: { en: '100% Private Space', hi: '100% गोपनीय संवाद' } },
      { iconKey: 'Sun', label: { en: 'Fear-Free Advice', hi: 'भय-मुक्त व सरल सलाह' } },
    ],
    imageSrc: '/src/assets/images/astrology_kundli_reading_1797829809676.webp',
    imageAlt: { en: '', hi: '' },
    exploreTo: '/booking',
    exploreLabel: { en: 'Explore Guidance', hi: 'मार्गदर्शन देखें' },
    waMessage: { en: '', hi: '' },
    sort_order: nextOrder,
    is_active: true,
  };
}

export function AdminBannersManager({ onUnauthorized }: AdminBannersManagerProps) {
  const { refresh: refreshPublicBanners } = useSiteBanners();

  const [subTab, setSubTab] = useState<BannerSubTab>('pages');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Loaded data
  const [pageBanners, setPageBanners] = useState<PageTopBannerRecord[]>([]);
  const [stripForm, setStripForm] = useState<AnnouncementStripConfig | null>(null);
  const [heroForm, setHeroForm] = useState<HomeHeroConfig | null>(null);
  const [intervalMs, setIntervalMs] = useState<number>(1500);
  const [slides, setSlides] = useState<HomeCarouselSlideRecord[]>([]);

  // Saving/uploading states
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // Slide editor state
  const [slideEditorOpen, setSlideEditorOpen] = useState(false);
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideForm, setSlideForm] = useState<HomeSlidePayload>(() => createEmptySlide(0));

  // Delete confirmation modal
  const [deleteSlideTarget, setDeleteSlideTarget] = useState<HomeCarouselSlideRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const deleteDialogRef = useRef<HTMLDivElement>(null);

  const handleCloseDelete = useCallback(() => {
    if (!deleting) setDeleteSlideTarget(null);
  }, [deleting]);

  useDialogAccessibility(Boolean(deleteSlideTarget), handleCloseDelete, deleteDialogRef);

  const loadConfig = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminBanners();
      setPageBanners(data.pageBanners);
      setStripForm(data.announcementStrip);
      setHeroForm(data.homeHero);
      setIntervalMs(data.carouselIntervalMs || 1500);
      setSlides(data.homeSlides);
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not load banners config.',
      });
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void loadConfig();
  }, [loadConfig]);

  const handleUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    key: string,
    onUrl: (url: string) => void
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadingKey(key);
    setNotice(null);
    try {
      const uploaded = await uploadFestivalImage(file);
      onUrl(uploaded.url);
      setNotice({ type: 'success', text: 'Image uploaded locally. Click Save to apply.' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Upload failed.',
      });
    } finally {
      setUploadingKey(null);
    }
  };

  const updateLocalPageBanner = (
    pageKey: PageTopBannerRecord['pageKey'],
    patch: Partial<PageTopBannerRecord>
  ) => {
    setPageBanners((prev) =>
      prev.map((b) => (b.pageKey === pageKey ? { ...b, ...patch } : b))
    );
  };

  const handleSavePageBanner = async (banner: PageTopBannerRecord) => {
    setSavingKey(`page:${banner.pageKey}`);
    setNotice(null);
    try {
      await savePageTopBanner(banner.pageKey, {
        imageUrl: banner.imageUrl,
        alt: banner.alt,
        ariaLabel: banner.ariaLabel,
        linkTarget: banner.linkTarget,
        linkAriaLabel: banner.linkAriaLabel,
        is_active: banner.is_active,
      });
      await refreshPublicBanners();
      setNotice({ type: 'success', text: `${banner.label} top banner saved & live!` });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save page banner.',
      });
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveStrip = async (e: FormEvent) => {
    e.preventDefault();
    if (!stripForm) return;
    setSavingKey('strip');
    setNotice(null);
    try {
      await saveAnnouncementStrip(stripForm);
      await refreshPublicBanners();
      setNotice({ type: 'success', text: 'Top Announcement Strip updated & live!' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save strip.',
      });
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveHero = async (e: FormEvent) => {
    e.preventDefault();
    if (!heroForm) return;
    setSavingKey('hero');
    setNotice(null);
    try {
      await saveHomeHero(heroForm);
      await refreshPublicBanners();
      setNotice({ type: 'success', text: 'Home Hero banner updated & live!' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save Home hero.',
      });
    } finally {
      setSavingKey(null);
    }
  };

  const handleSaveInterval = async () => {
    setSavingKey('interval');
    setNotice(null);
    try {
      const saved = await saveCarouselInterval(intervalMs);
      setIntervalMs(saved);
      await refreshPublicBanners();
      setNotice({ type: 'success', text: `Home slide timer updated to ${saved} ms.` });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save timer.',
      });
    } finally {
      setSavingKey(null);
    }
  };

  const openAddSlide = () => {
    setEditingSlideId(null);
    setSlideForm(createEmptySlide(slides.length));
    setSlideEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditSlide = (slide: HomeCarouselSlideRecord) => {
    setEditingSlideId(slide.id);
    setSlideForm({
      id: slide.id,
      iconKey: slide.iconKey,
      tabLabel: { ...slide.tabLabel },
      kicker: { ...slide.kicker },
      headline: { ...slide.headline },
      subline: { ...slide.subline },
      highlights: slide.highlights.map((h) => ({ iconKey: h.iconKey, label: { ...h.label } })),
      imageSrc: slide.imageSrc,
      imageAlt: { ...slide.imageAlt },
      exploreTo: slide.exploreTo,
      exploreLabel: { ...slide.exploreLabel },
      waMessage: { ...slide.waMessage },
      sort_order: slide.sort_order,
      is_active: slide.is_active,
    });
    setSlideEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveSlide = async (e: FormEvent) => {
    e.preventDefault();
    if (!slideForm.tabLabel.en.trim() || !slideForm.tabLabel.hi.trim()) {
      setNotice({ type: 'error', text: 'Please enter both English and Hindi tab labels.' });
      return;
    }
    if (!slideForm.headline.en.trim() || !slideForm.headline.hi.trim()) {
      setNotice({ type: 'error', text: 'Please enter both English and Hindi headlines.' });
      return;
    }
    setSavingKey('slide');
    setNotice(null);
    try {
      if (editingSlideId) {
        const { id: _ignored, ...rest } = slideForm;
        await updateAdminSlide(editingSlideId, rest);
        setNotice({ type: 'success', text: `Slide "${slideForm.tabLabel.en}" updated!` });
      } else {
        await createAdminSlide({
          ...slideForm,
          id: slideForm.id?.trim() || undefined,
        });
        setNotice({ type: 'success', text: `Slide "${slideForm.tabLabel.en}" added!` });
      }
      setSlideEditorOpen(false);
      setEditingSlideId(null);
      await loadConfig();
      await refreshPublicBanners();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save slide.',
      });
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleSlide = async (slide: HomeCarouselSlideRecord) => {
    setSavingKey(`toggle:${slide.id}`);
    setNotice(null);
    try {
      await toggleAdminSlideActive(slide.id, !slide.is_active);
      await loadConfig();
      await refreshPublicBanners();
      setNotice({
        type: 'success',
        text: `Slide "${slide.tabLabel.en}" is now ${!slide.is_active ? 'visible' : 'hidden'}.`,
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not toggle slide.',
      });
    } finally {
      setSavingKey(null);
    }
  };

  const handleConfirmDeleteSlide = async () => {
    if (!deleteSlideTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      await deleteAdminSlide(deleteSlideTarget.id);
      setNotice({ type: 'success', text: `Deleted slide "${deleteSlideTarget.tabLabel.en}".` });
      setDeleteSlideTarget(null);
      await loadConfig();
      await refreshPublicBanners();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not delete slide.',
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#C89535]/30 bg-[#FFFDF9] p-10 text-center text-sm text-[#7B5613] inline-flex w-full items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        <span>Loading top banners…</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 ${
            notice.type === 'success'
              ? 'border-[#1B6B46]/35 bg-[#E6F4EC] text-[#1B6B46]'
              : 'border-[#9E4B0F]/45 bg-[#FBF2DF] text-[#7A3E36]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {notice.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span>{notice.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss"
            className="p-1 rounded hover:bg-black/5 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'pages' as const, label: `All Page Banners (${pageBanners.length})` },
            { id: 'hero' as const, label: 'Home Hero & Top Strip' },
            { id: 'slides' as const, label: `Home Carousel Slides (${slides.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`h-9 px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                subTab === tab.id
                  ? 'bg-[#241937] text-[#FCF7ED]'
                  : 'text-[#433A4B] hover:bg-[#F5ECDA] hover:text-[#241937]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void loadConfig()}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#8F7448] bg-[#FFFDF9] hover:bg-[#F5EAD5] text-xs font-semibold text-[#241937] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reload</span>
        </button>
      </div>

      {/* 1. ALL INNER PAGE TOP BRAND BANNERS */}
      {subTab === 'pages' && (
        <div className="space-y-4">
          {pageBanners.map((banner) => {
            const isSaving = savingKey === `page:${banner.pageKey}`;
            const isUploading = uploadingKey === `page:${banner.pageKey}`;
            const preview = isSafePreviewUrl(banner.imageUrl) ? banner.imageUrl : '';
            return (
              <article
                key={banner.pageKey}
                className={`rounded-2xl border p-5 space-y-4 ${
                  banner.is_active ? 'border-[#C89535]/45 bg-[#FFFDF9]' : 'border-[#9E4B0F]/30 bg-[#FAF4EB]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#C89535]/20">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-editorial text-lg font-semibold text-[#241937]">
                      {banner.label}
                    </h3>
                    <span className="font-mono text-[11px] text-[#7B5613]">/{banner.pageKey}</span>
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                        banner.is_active
                          ? 'bg-[#E6F4EC] text-[#1B6B46] border-[#1B6B46]/30'
                          : 'bg-[#F5ECEA] text-[#7A3E36] border-[#9E4B0F]/30'
                      }`}
                    >
                      {banner.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#241937] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={banner.is_active}
                      onChange={(e) =>
                        updateLocalPageBanner(banner.pageKey, { is_active: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#1B6B46]"
                    />
                    <span>Show on page top</span>
                  </label>
                </div>

                {preview ? (
                  <div className="rounded-xl overflow-hidden border border-[#8F7448]/40 bg-[#F5ECDA]">
                    <img
                      src={preview}
                      alt={banner.alt.en || banner.label}
                      className="w-full max-h-44 object-cover aspect-[8/3]"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#8F7448]/60 bg-[#FCF7ED] px-4 py-6 text-center text-xs text-[#6E6178]">
                    No banner image set yet. Upload a 1600×600 (8:3) banner or paste an image URL.
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2 flex flex-wrap gap-2 items-end">
                    <div className="flex-1 min-w-[220px]">
                      <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                        Banner Image URL
                      </label>
                      <input
                        type="text"
                        value={banner.imageUrl}
                        onChange={(e) =>
                          updateLocalPageBanner(banner.pageKey, { imageUrl: e.target.value })
                        }
                        placeholder="/images/banner-...webp or upload"
                        className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs text-[#241937]"
                      />
                    </div>
                    <label className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#8F7448] bg-[#F5ECDA] hover:bg-[#EDE0C6] text-xs font-semibold text-[#241937] cursor-pointer whitespace-nowrap">
                      {isUploading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{isUploading ? 'Uploading…' : 'Upload Image'}</span>
                      <input
                        type="file"
                        accept="image/webp,image/jpeg,image/png"
                        className="sr-only"
                        disabled={isUploading}
                        onChange={(e) =>
                          void handleUpload(e, `page:${banner.pageKey}`, (url) =>
                            updateLocalPageBanner(banner.pageKey, { imageUrl: url })
                          )
                        }
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                      Click Link / Scroll Anchor
                    </label>
                    <input
                      type="text"
                      value={banner.linkTarget}
                      onChange={(e) =>
                        updateLocalPageBanner(banner.pageKey, { linkTarget: e.target.value })
                      }
                      placeholder="/booking, /panchang, #stories-section, or https://..."
                      className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs text-[#241937]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                      Alt Text (English)
                    </label>
                    <input
                      type="text"
                      value={banner.alt.en}
                      onChange={(e) =>
                        updateLocalPageBanner(banner.pageKey, {
                          alt: { ...banner.alt, en: e.target.value },
                        })
                      }
                      className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs text-[#241937]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                      Alt Text (Hindi)
                    </label>
                    <input
                      type="text"
                      value={banner.alt.hi}
                      onChange={(e) =>
                        updateLocalPageBanner(banner.pageKey, {
                          alt: { ...banner.alt, hi: e.target.value },
                        })
                      }
                      className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi text-[#241937]"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2 border-t border-[#C89535]/20">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => void handleSavePageBanner(banner)}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {isSaving ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>Save {banner.label}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* 2. HOME HERO & TOP ANNOUNCEMENT STRIP */}
      {subTab === 'hero' && stripForm && heroForm && (
        <div className="space-y-6">
          {/* Announcement Strip */}
          <form
            onSubmit={handleSaveStrip}
            className="rounded-2xl border border-[#C89535]/45 bg-[#FFFDF9] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#C89535]/20">
              <div>
                <h3 className="font-editorial text-lg font-semibold text-[#241937]">
                  Home Top Announcement Strip
                </h3>
                <p className="text-xs text-[#6E6178]">
                  Shown at the very top of Home when no active Festival Offer overrides it.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={stripForm.is_active}
                  onChange={(e) => setStripForm({ ...stripForm, is_active: e.target.checked })}
                  className="w-4 h-4 accent-[#1B6B46]"
                />
                <span>Visible</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Strip Text (EN)
                </label>
                <input
                  type="text"
                  required
                  value={stripForm.text.en}
                  onChange={(e) =>
                    setStripForm({ ...stripForm, text: { ...stripForm.text, en: e.target.value } })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Strip Text (HI)
                </label>
                <input
                  type="text"
                  required
                  value={stripForm.text.hi}
                  onChange={(e) =>
                    setStripForm({ ...stripForm, text: { ...stripForm.text, hi: e.target.value } })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Button Label (EN)
                </label>
                <input
                  type="text"
                  required
                  value={stripForm.ctaLabel.en}
                  onChange={(e) =>
                    setStripForm({
                      ...stripForm,
                      ctaLabel: { ...stripForm.ctaLabel, en: e.target.value },
                    })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Button Label (HI)
                </label>
                <input
                  type="text"
                  required
                  value={stripForm.ctaLabel.hi}
                  onChange={(e) =>
                    setStripForm({
                      ...stripForm,
                      ctaLabel: { ...stripForm.ctaLabel, hi: e.target.value },
                    })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Extra Desktop Note
                </label>
                <input
                  type="text"
                  value={stripForm.noteEn}
                  onChange={(e) => setStripForm({ ...stripForm, noteEn: e.target.value })}
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingKey === 'strip'}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#241937] text-[#FCF7ED] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingKey === 'strip' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Save Top Strip</span>
              </button>
            </div>
          </form>

          {/* Home Hero Banner */}
          <form
            onSubmit={handleSaveHero}
            className="rounded-2xl border border-[#C89535]/45 bg-[#FFFDF9] p-5 space-y-5"
          >
            <h3 className="font-editorial text-lg font-semibold text-[#241937] pb-3 border-b border-[#C89535]/20">
              Home Main Hero Banner
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Desktop Hero Image */}
              <div className="space-y-2">
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613]">
                  Desktop Hero Image
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={heroForm.desktopImageUrl}
                    onChange={(e) => setHeroForm({ ...heroForm, desktopImageUrl: e.target.value })}
                    className="flex-1 h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                  />
                  <label className="inline-flex items-center gap-1 h-10 px-3 rounded-xl border border-[#8F7448] bg-[#F5ECDA] text-xs font-semibold cursor-pointer whitespace-nowrap">
                    {uploadingKey === 'hero-desktop' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="sr-only"
                      onChange={(e) =>
                        void handleUpload(e, 'hero-desktop', (url) =>
                          setHeroForm((prev) => (prev ? { ...prev, desktopImageUrl: url } : prev))
                        )
                      }
                    />
                  </label>
                </div>
                {isSafePreviewUrl(heroForm.desktopImageUrl) && (
                  <img
                    src={heroForm.desktopImageUrl}
                    alt="Desktop hero preview"
                    className="w-full h-28 rounded-xl object-cover border border-[#8F7448]/40"
                  />
                )}
              </div>

              {/* Mobile Hero Image */}
              <div className="space-y-2">
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613]">
                  Mobile Hero Image
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={heroForm.mobileImageUrl}
                    onChange={(e) => setHeroForm({ ...heroForm, mobileImageUrl: e.target.value })}
                    className="flex-1 h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                  />
                  <label className="inline-flex items-center gap-1 h-10 px-3 rounded-xl border border-[#8F7448] bg-[#F5ECDA] text-xs font-semibold cursor-pointer whitespace-nowrap">
                    {uploadingKey === 'hero-mobile' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="sr-only"
                      onChange={(e) =>
                        void handleUpload(e, 'hero-mobile', (url) =>
                          setHeroForm((prev) => (prev ? { ...prev, mobileImageUrl: url } : prev))
                        )
                      }
                    />
                  </label>
                </div>
                {isSafePreviewUrl(heroForm.mobileImageUrl) && (
                  <img
                    src={heroForm.mobileImageUrl}
                    alt="Mobile hero preview"
                    className="w-full h-28 rounded-xl object-cover border border-[#8F7448]/40"
                  />
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Kicker (EN)
                </label>
                <input
                  type="text"
                  required
                  value={heroForm.kicker.en}
                  onChange={(e) =>
                    setHeroForm({ ...heroForm, kicker: { ...heroForm.kicker, en: e.target.value } })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Kicker (HI)
                </label>
                <input
                  type="text"
                  required
                  value={heroForm.kicker.hi}
                  onChange={(e) =>
                    setHeroForm({ ...heroForm, kicker: { ...heroForm.kicker, hi: e.target.value } })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Hero Lead Line (EN)
                </label>
                <input
                  type="text"
                  required
                  value={heroForm.subtitleLead.en}
                  onChange={(e) =>
                    setHeroForm({
                      ...heroForm,
                      subtitleLead: { ...heroForm.subtitleLead, en: e.target.value },
                    })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Hero Lead Line (HI)
                </label>
                <input
                  type="text"
                  required
                  value={heroForm.subtitleLead.hi}
                  onChange={(e) =>
                    setHeroForm({
                      ...heroForm,
                      subtitleLead: { ...heroForm.subtitleLead, hi: e.target.value },
                    })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Hero Description (EN)
                </label>
                <textarea
                  rows={3}
                  required
                  value={heroForm.subtitleBody.en}
                  onChange={(e) =>
                    setHeroForm({
                      ...heroForm,
                      subtitleBody: { ...heroForm.subtitleBody, en: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#8F7448] bg-[#FCF7ED] p-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Hero Description (HI)
                </label>
                <textarea
                  rows={3}
                  required
                  value={heroForm.subtitleBody.hi}
                  onChange={(e) =>
                    setHeroForm({
                      ...heroForm,
                      subtitleBody: { ...heroForm.subtitleBody, hi: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-[#8F7448] bg-[#FCF7ED] p-3 text-xs font-hindi"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                  Headline Rotation Speed (ms)
                </label>
                <input
                  type="number"
                  min={1000}
                  max={15000}
                  step={100}
                  value={heroForm.rotationMs}
                  onChange={(e) =>
                    setHeroForm({ ...heroForm, rotationMs: Number(e.target.value) || 3800 })
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                />
              </div>
            </div>

            {/* Rotating Headlines Editor (EN & HI) */}
            {(['en', 'hi'] as const).map((lang) => (
              <div key={lang} className="space-y-2 pt-3 border-t border-[#C89535]/20">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                    Rotating Headlines ({lang === 'en' ? 'English' : 'Hindi'})
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroForm({
                        ...heroForm,
                        headlines: {
                          ...heroForm.headlines,
                          [lang]: [...heroForm.headlines[lang], { lead: '', accent: '' }],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 h-7 px-3 rounded-full bg-[#F5ECDA] text-[11px] font-semibold text-[#241937] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" aria-hidden="true" />
                    <span>Add Line</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {heroForm.headlines[lang].map((pair, idx) => (
                    <div key={`${lang}-${idx}`} className="flex flex-wrap sm:flex-nowrap gap-2 items-center">
                      <input
                        type="text"
                        required
                        placeholder="Line 1 (dark)"
                        value={pair.lead}
                        onChange={(e) => {
                          const next = [...heroForm.headlines[lang]];
                          next[idx] = { ...next[idx], lead: e.target.value };
                          setHeroForm({
                            ...heroForm,
                            headlines: { ...heroForm.headlines, [lang]: next },
                          });
                        }}
                        className={`flex-1 h-9 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs ${
                          lang === 'hi' ? 'font-hindi' : ''
                        }`}
                      />
                      <input
                        type="text"
                        required
                        placeholder="Line 2 (gold accent)"
                        value={pair.accent}
                        onChange={(e) => {
                          const next = [...heroForm.headlines[lang]];
                          next[idx] = { ...next[idx], accent: e.target.value };
                          setHeroForm({
                            ...heroForm,
                            headlines: { ...heroForm.headlines, [lang]: next },
                          });
                        }}
                        className={`flex-1 h-9 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs ${
                          lang === 'hi' ? 'font-hindi' : ''
                        }`}
                      />
                      {heroForm.headlines[lang].length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = heroForm.headlines[lang].filter((_, i) => i !== idx);
                            setHeroForm({
                              ...heroForm,
                              headlines: { ...heroForm.headlines, [lang]: next },
                            });
                          }}
                          aria-label="Remove headline"
                          className="h-9 w-9 rounded-full border border-[#9E4B0F]/35 text-[#7A3E36] hover:bg-[#F5ECEA] inline-flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex justify-end pt-2 border-t border-[#C89535]/20">
              <button
                type="submit"
                disabled={savingKey === 'hero'}
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#241937] text-[#FCF7ED] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingKey === 'hero' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Save Home Hero Banner</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. HOME ROTATING CAROUSEL SLIDES (16+ Slides) */}
      {subTab === 'slides' && (
        <div className="space-y-5">
          {/* Slide Editor */}
          {slideEditorOpen && (
            <form
              onSubmit={handleSaveSlide}
              className="rounded-2xl border border-[#4B2E8A]/45 bg-[#FFFDF9] p-5 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#C89535]/20">
                <h3 className="font-editorial text-xl font-semibold text-[#241937]">
                  {editingSlideId ? `Edit Slide (${editingSlideId})` : 'Add New Home Slide'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSlideEditorOpen(false);
                    setEditingSlideId(null);
                  }}
                  aria-label="Close"
                  className="p-2 rounded-full border border-[#8F7448] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Tab Label (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={slideForm.tabLabel.en}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        tabLabel: { ...slideForm.tabLabel, en: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Tab Label (HI) *
                  </label>
                  <input
                    type="text"
                    required
                    value={slideForm.tabLabel.hi}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        tabLabel: { ...slideForm.tabLabel, hi: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Kicker (EN)
                  </label>
                  <input
                    type="text"
                    value={slideForm.kicker.en}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        kicker: { ...slideForm.kicker, en: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Kicker (HI)
                  </label>
                  <input
                    type="text"
                    value={slideForm.kicker.hi}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        kicker: { ...slideForm.kicker, hi: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Headline (EN) *
                  </label>
                  <input
                    type="text"
                    required
                    value={slideForm.headline.en}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        headline: { ...slideForm.headline, en: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Headline (HI) *
                  </label>
                  <input
                    type="text"
                    required
                    value={slideForm.headline.hi}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        headline: { ...slideForm.headline, hi: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Subline (EN)
                  </label>
                  <textarea
                    rows={2}
                    value={slideForm.subline.en}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        subline: { ...slideForm.subline, en: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-[#8F7448] bg-[#FCF7ED] p-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Subline (HI)
                  </label>
                  <textarea
                    rows={2}
                    value={slideForm.subline.hi}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        subline: { ...slideForm.subline, hi: e.target.value },
                      })
                    }
                    className="w-full rounded-xl border border-[#8F7448] bg-[#FCF7ED] p-3 text-xs font-hindi"
                  />
                </div>
                <div className="md:col-span-2 flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[220px]">
                    <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                      Slide Photo URL
                    </label>
                    <input
                      type="text"
                      value={slideForm.imageSrc}
                      onChange={(e) => setSlideForm({ ...slideForm, imageSrc: e.target.value })}
                      className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                    />
                  </div>
                  <label className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl border border-[#8F7448] bg-[#F5ECDA] text-xs font-semibold cursor-pointer whitespace-nowrap">
                    {uploadingKey === 'slide-photo' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="sr-only"
                      onChange={(e) =>
                        void handleUpload(e, 'slide-photo', (url) =>
                          setSlideForm((prev) => ({ ...prev, imageSrc: url }))
                        )
                      }
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Explore Link
                  </label>
                  <input
                    type="text"
                    value={slideForm.exploreTo}
                    onChange={(e) => setSlideForm({ ...slideForm, exploreTo: e.target.value })}
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                      Icon
                    </label>
                    <select
                      value={slideForm.iconKey}
                      onChange={(e) => setSlideForm({ ...slideForm, iconKey: e.target.value })}
                      className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-2 text-xs"
                    >
                      {ICON_OPTIONS.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                      Order
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      value={slideForm.sort_order}
                      onChange={(e) =>
                        setSlideForm({ ...slideForm, sort_order: Number(e.target.value) || 0 })
                      }
                      className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Explore Button Label (EN)
                  </label>
                  <input
                    type="text"
                    value={slideForm.exploreLabel.en}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        exploreLabel: { ...slideForm.exploreLabel, en: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase text-[#7B5613] mb-1">
                    Explore Button Label (HI)
                  </label>
                  <input
                    type="text"
                    value={slideForm.exploreLabel.hi}
                    onChange={(e) =>
                      setSlideForm({
                        ...slideForm,
                        exploreLabel: { ...slideForm.exploreLabel, hi: e.target.value },
                      })
                    }
                    className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#C89535]/20">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={slideForm.is_active}
                    onChange={(e) => setSlideForm({ ...slideForm, is_active: e.target.checked })}
                    className="w-4 h-4 accent-[#1B6B46]"
                  />
                  <span>Show in Home carousel</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSlideEditorOpen(false);
                      setEditingSlideId(null);
                    }}
                    className="h-9 px-4 rounded-full border border-[#8F7448] text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingKey === 'slide'}
                    className="inline-flex items-center gap-1.5 h-9 px-5 rounded-full bg-[#241937] text-[#FCF7ED] text-xs font-semibold cursor-pointer disabled:opacity-60"
                  >
                    {savingKey === 'slide' && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    )}
                    <span>{editingSlideId ? 'Update Slide' : 'Add Slide'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Speed Control + Add Button */}
          <div className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-semibold text-[#7B5613]">
                Auto-change time (ms):
              </label>
              <input
                type="number"
                min={800}
                max={15000}
                step={100}
                value={intervalMs}
                onChange={(e) => setIntervalMs(Number(e.target.value) || 1500)}
                className="w-28 h-9 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-semibold"
              />
              <button
                type="button"
                disabled={savingKey === 'interval'}
                onClick={() => void handleSaveInterval()}
                className="inline-flex items-center gap-1 h-9 px-3.5 rounded-full border border-[#8F7448] bg-[#F5ECDA] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {savingKey === 'interval' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Save Timer</span>
              </button>
            </div>

            <button
              type="button"
              onClick={openAddSlide}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#241937] text-[#FCF7ED] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Slide</span>
            </button>
          </div>

          {/* Slides Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {slides.map((slide) => (
              <article
                key={slide.id}
                className={`rounded-2xl border overflow-hidden flex flex-col ${
                  slide.is_active ? 'border-[#C89535]/45 bg-[#FFFDF9]' : 'border-[#9E4B0F]/30 bg-[#FAF4EB]'
                }`}
              >
                <div className="relative h-36 bg-[#241937]">
                  {isSafePreviewUrl(slide.imageSrc) && (
                    <img
                      src={slide.imageSrc}
                      alt={slide.imageAlt.en || slide.tabLabel.en}
                      className="w-full h-full object-cover object-[50%_20%]"
                    />
                  )}
                  <span
                    className={`absolute top-2.5 right-2.5 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border backdrop-blur-sm ${
                      slide.is_active
                        ? 'bg-[#E6F4EC]/95 text-[#1B6B46] border-[#1B6B46]/35'
                        : 'bg-[#F5ECEA]/95 text-[#7A3E36] border-[#9E4B0F]/35'
                    }`}
                  >
                    {slide.is_active ? 'Active' : 'Hidden'} · #{slide.sort_order}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-[#7B5613]">
                      {slide.tabLabel.en} · <span className="font-hindi">{slide.tabLabel.hi}</span>
                    </p>
                    <h4 className="font-editorial text-base font-semibold text-[#241937] line-clamp-2 mt-1">
                      {slide.headline.en}
                    </h4>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#C89535]/20">
                    <button
                      type="button"
                      disabled={savingKey === `toggle:${slide.id}`}
                      onClick={() => void handleToggleSlide(slide)}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#8F7448]/60 bg-[#FCF7ED] text-[11px] font-semibold cursor-pointer"
                    >
                      {slide.is_active ? (
                        <EyeOff className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <Eye className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{slide.is_active ? 'Hide' : 'Show'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditSlide(slide)}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#8F7448]/60 bg-[#FCF7ED] text-[11px] font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteSlideTarget(slide)}
                      aria-label={`Delete slide ${slide.tabLabel.en}`}
                      className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-[#9E4B0F]/40 text-[#7A3E36] hover:bg-[#F5ECEA] ml-auto cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Delete Slide Confirmation Modal */}
      {deleteSlideTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241937]/50 p-4"
          onClick={handleCloseDelete}
        >
          <div
            ref={deleteDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-slide-title"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#9E4B0F]/45 bg-[#FFFDF9] p-6 space-y-4 shadow-2xl"
          >
            <h3 id="delete-slide-title" className="font-editorial text-xl font-semibold text-[#241937]">
              Delete Carousel Slide?
            </h3>
            <p className="text-sm text-[#433A4B]">
              Permanently delete slide <strong>{deleteSlideTarget.tabLabel.en}</strong> from the Home carousel?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleCloseDelete}
                className="h-9 px-4 rounded-full border border-[#8F7448] text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDeleteSlide()}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#7A3E36] text-[#FCF7ED] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
