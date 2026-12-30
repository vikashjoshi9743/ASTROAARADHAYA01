import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Image,
  ImagePlus,
  Inbox,
  Layers,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { AdminBannersManager } from '@/src/components/admin/AdminBannersManager';
import { AdminFaqsManager } from '@/src/components/admin/AdminFaqsManager';
import { AdminGuidesManager } from '@/src/components/admin/AdminGuidesManager';
import { AdminLeadsManager } from '@/src/components/admin/AdminLeadsManager';
import { AdminReviewsManager } from '@/src/components/admin/AdminReviewsManager';
import { AdminServicesManager } from '@/src/components/admin/AdminServicesManager';
import { AdminSiteSettingsManager } from '@/src/components/admin/AdminSiteSettingsManager';
import { useFestivalOffers } from '@/src/contexts/FestivalOffersContext';
import {
  DEFAULT_SIDE_SLIDE_CONFIG,
  getIstDateString,
  getStoredSideSlideConfigById,
  saveSideSlideConfig,
  SIDE_SLIDE_PAGE_OPTIONS,
  type FestivalPlacement,
  type SideSlideInConfig,
  type SideSlidePageKey,
} from '@/src/data/festivalOffersConfig';
import {
  adminLogin,
  adminLogout,
  checkAdminSessionStatus,
  createAdminFestival,
  deleteAdminFestival,
  fetchAdminFestivals,
  setupLocalAdmin,
  toggleFestivalPublish,
  updateAdminFestival,
  uploadFestivalImage,
  type AdminUserSummary,
  type ApiFestivalOffer,
  type FestivalOfferPayload,
} from '@/src/lib/festivalsApi';
import { useDialogAccessibility } from '@/src/hooks/useDialogAccessibility';
import { useDocumentTitle } from '@/src/hooks/useDocumentTitle';
import { ROUTES } from '@/src/lib/routes';

const ALL_PLACEMENTS: Array<{ id: FestivalPlacement; label: string }> = [
  { id: 'strip', label: 'Top Strip' },
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
  { id: 'services', label: 'Services' },
  { id: 'freeKundli', label: 'Free Kundli' },
  { id: 'loveMatch', label: 'Love Match' },
  { id: 'panchang', label: 'Panchang' },
  { id: 'stories', label: 'Stories' },
  { id: 'guides', label: 'Guides' },
  { id: 'locations', label: 'Countries & Cities' },
  { id: 'introModal', label: 'Intro Popup' },
  { id: 'sideSlideIn', label: 'Side Slide-In Card (Triangle)' },
];

type CampaignStatus = 'live' | 'scheduled' | 'expired' | 'draft';

function getCampaignStatus(offer: ApiFestivalOffer, todayIst: string): CampaignStatus {
  if (!offer.is_published) return 'draft';
  if (todayIst < offer.start_date) return 'scheduled';
  if (todayIst > offer.end_date) return 'expired';
  return 'live';
}

const STATUS_BADGES: Record<CampaignStatus, { label: string; className: string }> = {
  live: {
    label: 'Live Now',
    className: 'bg-[#E6F4EC] text-[#1B6B46] border-[#1B6B46]/35',
  },
  scheduled: {
    label: 'Scheduled',
    className: 'bg-[#FBF2DF] text-[#7B5613] border-[#8F7448]',
  },
  expired: {
    label: 'Expired',
    className: 'bg-[#F5ECEA] text-[#7A3E36] border-[#9E4B0F]/35',
  },
  draft: {
    label: 'Draft',
    className: 'bg-[#EFEAF5] text-[#4A3B63] border-[#5A4B75]/30',
  },
};

function createEmptyForm(todayIst: string): FestivalOfferPayload {
  return {
    festival_name_en: '',
    festival_name_hi: '',
    title_en: '',
    title_hi: '',
    subtitle_en: '',
    subtitle_hi: '',
    image_url: '',
    start_date: todayIst,
    end_date: todayIst,
    placements: ['strip', 'home', 'services'],
    priority: 0,
    is_published: false,
  };
}

function toFormPayload(row: ApiFestivalOffer): FestivalOfferPayload {
  return {
    festival_name_en: row.festival_name_en,
    festival_name_hi: row.festival_name_hi ?? '',
    title_en: row.title_en ?? '',
    title_hi: row.title_hi ?? '',
    subtitle_en: row.subtitle_en ?? '',
    subtitle_hi: row.subtitle_hi ?? '',
    image_url: row.image_url ?? '',
    start_date: row.start_date,
    end_date: row.end_date,
    placements: [...row.placements],
    priority: row.priority,
    is_published: row.is_published,
  };
}

function normalizePayloadForApi(form: FestivalOfferPayload): FestivalOfferPayload {
  const clean = (v: string | null) => (v && v.trim().length > 0 ? v.trim() : null);
  return {
    festival_name_en: form.festival_name_en.trim(),
    festival_name_hi: clean(form.festival_name_hi),
    title_en: clean(form.title_en),
    title_hi: clean(form.title_hi),
    subtitle_en: clean(form.subtitle_en),
    subtitle_hi: clean(form.subtitle_hi),
    image_url: clean(form.image_url),
    start_date: form.start_date.trim(),
    end_date: form.end_date.trim(),
    placements: form.placements,
    priority: Number.isFinite(Number(form.priority)) ? Math.round(Number(form.priority)) : 0,
    is_published: Boolean(form.is_published),
  };
}

export type AdminDashboardTab =
  | 'festivals'
  | 'services'
  | 'banners'
  | 'leads'
  | 'reviews'
  | 'faqs'
  | 'guides'
  | 'settings';

const VALID_ADMIN_TABS: readonly AdminDashboardTab[] = [
  'festivals',
  'services',
  'banners',
  'leads',
  'reviews',
  'faqs',
  'guides',
  'settings',
];

function parseAdminTab(raw: string | null, fallback: AdminDashboardTab): AdminDashboardTab {
  if (raw && (VALID_ADMIN_TABS as readonly string[]).includes(raw)) {
    return raw as AdminDashboardTab;
  }
  return fallback;
}

export function AdminFestivalsPage({
  initialTab = 'festivals',
}: {
  initialTab?: AdminDashboardTab;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { refresh: refreshPublicOffers } = useFestivalOffers();

  useDocumentTitle(
    'Festival Manager | ASTRO AARADHYA',
    'Private festival campaign manager.',
    { lang: 'en', robots: 'noindex, nofollow' }
  );

  // Enforce noindex meta explicitly on mount/unmount as an extra guardrail.
  useEffect(() => {
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const prevContent = meta?.getAttribute('content') ?? null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (meta && prevContent !== null) {
        meta.setAttribute('content', prevContent);
      }
    };
  }, []);

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [admin, setAdmin] = useState<AdminUserSummary | null>(null);
  const [setupRequired, setSetupRequired] = useState(false);
  const [activeTab, setActiveTabState] = useState<AdminDashboardTab>(() =>
    parseAdminTab(searchParams.get('tab'), initialTab)
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab) {
      setActiveTabState(parseAdminTab(paramTab, initialTab));
    } else {
      setActiveTabState(initialTab);
    }
  }, [initialTab, searchParams]);

  const setActiveTab = useCallback(
    (tab: AdminDashboardTab) => {
      setActiveTabState(tab);
      const next = new URLSearchParams(searchParams);
      if (tab === initialTab) {
        next.delete('tab');
      } else {
        next.set('tab', tab);
      }
      setSearchParams(next, { replace: true });
    },
    [initialTab, searchParams, setSearchParams]
  );

  // Login / local first-run setup form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Festival list state
  const [festivals, setFestivals] = useState<ApiFestivalOffer[]>([]);
  const [todayIst, setTodayIst] = useState<string>(() => getIstDateString());
  const [listLoading, setListLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | CampaignStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FestivalOfferPayload>(() =>
    createEmptyForm(getIstDateString())
  );
  const [sideSlideForm, setSideSlideForm] = useState<SideSlideInConfig>(
    DEFAULT_SIDE_SLIDE_CONFIG
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState<ApiFestivalOffer | null>(null);
  const [deleting, setDeleting] = useState(false);
  const deleteDialogRef = useRef<HTMLDivElement>(null);

  const handleCloseDelete = useCallback(() => {
    if (!deleting) setDeleteTarget(null);
  }, [deleting]);

  useDialogAccessibility(Boolean(deleteTarget), handleCloseDelete, deleteDialogRef);

  const loadAdminList = useCallback(async () => {
    setListLoading(true);
    try {
      const data = await fetchAdminFestivals();
      setFestivals(data.festivals);
      setTodayIst(data.todayIst);
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        setAdmin(null);
        setFestivals([]);
        setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
      } else {
        setNotice({
          type: 'error',
          text: err instanceof Error ? err.message : 'Could not load festival offers.',
        });
      }
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const status = await checkAdminSessionStatus();
        if (!active) return;
        setAdmin(status.admin);
        setSetupRequired(import.meta.env.DEV && status.setupRequired);
        if (status.admin) {
          await loadAdminList();
        }
      } finally {
        if (active) setCheckingAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAdminList]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError(null);
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Please enter both email and password.');
      return;
    }
    if (setupRequired && import.meta.env.DEV) {
      if (loginPassword.length < 8) {
        setLoginError('Password must be at least 8 characters.');
        return;
      }
      if (loginPassword !== confirmPassword) {
        setLoginError('Passwords do not match.');
        return;
      }
    }
    setLoginLoading(true);
    try {
      const user =
        setupRequired && import.meta.env.DEV
          ? await setupLocalAdmin(loginEmail.trim(), loginPassword)
          : await adminLogin(loginEmail.trim(), loginPassword);
      setAdmin(user);
      setSetupRequired(false);
      setLoginPassword('');
      setConfirmPassword('');
      setNotice(null);
      await loadAdminList();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await adminLogout();
    } finally {
      setAdmin(null);
      setFestivals([]);
      setEditorOpen(false);
      setEditingId(null);
      setNotice(null);
    }
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(createEmptyForm(todayIst));
    setSideSlideForm(DEFAULT_SIDE_SLIDE_CONFIG);
    setEditorOpen(true);
    setNotice(null);
  };

  const openEditForm = (offer: ApiFestivalOffer) => {
    setEditingId(offer.id);
    setForm(toFormPayload(offer));
    setSideSlideForm(getStoredSideSlideConfigById(`db-${offer.id}`));
    setEditorOpen(true);
    setNotice(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const togglePlacement = (placement: FestivalPlacement) => {
    setForm((prev) => {
      const exists = prev.placements.includes(placement);
      return {
        ...prev,
        placements: exists
          ? prev.placements.filter((p) => p !== placement)
          : [...prev.placements, placement],
      };
    });
  };

  const handleImageFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploading(true);
    setNotice(null);
    try {
      const uploaded = await uploadFestivalImage(file);
      setForm((prev) => ({ ...prev, image_url: uploaded.url }));
      setNotice({
        type: 'success',
        text: `Image uploaded (${Math.round(uploaded.size / 1024)} KB). Remember to click Save.`,
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        setAdmin(null);
        setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
      } else {
        setNotice({
          type: 'error',
          text: err instanceof Error ? err.message : 'Image upload failed.',
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    if (!form.festival_name_en.trim()) {
      setNotice({ type: 'error', text: 'English Festival Name is required.' });
      return;
    }
    if (!form.start_date || !form.end_date || form.end_date < form.start_date) {
      setNotice({ type: 'error', text: 'End date must be on or after start date.' });
      return;
    }
    const rawImg = (form.image_url ?? '').trim();
    const isAllowedDevLocalImg =
      import.meta.env.DEV &&
      (/^\/api\/local-uploads\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(rawImg) ||
        /^\/src\/assets\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(rawImg)) &&
      !rawImg.includes('..');
    if (rawImg && !rawImg.startsWith('https://') && !isAllowedDevLocalImg) {
      setNotice({
        type: 'error',
        text: import.meta.env.DEV
          ? 'Image URL must start with https://, be a local uploaded image, or be empty.'
          : 'Image URL must start with https:// or be empty.',
      });
      return;
    }

    setSaving(true);
    try {
      const payload = normalizePayloadForApi(form);
      if (editingId === null) {
        const created = await createAdminFestival(payload);
        saveSideSlideConfig(`db-${created.id}`, sideSlideForm);
        setFestivals((prev) => [created, ...prev]);
        setNotice({ type: 'success', text: `Created "${created.festival_name_en}".` });
      } else {
        const updated = await updateAdminFestival(editingId, payload);
        saveSideSlideConfig(`db-${updated.id}`, sideSlideForm);
        setFestivals((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setNotice({ type: 'success', text: `Updated "${updated.festival_name_en}".` });
      }
      setEditorOpen(false);
      setEditingId(null);
      await refreshPublicOffers();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        setAdmin(null);
        setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
      } else {
        setNotice({
          type: 'error',
          text: err instanceof Error ? err.message : 'Could not save festival offer.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (offer: ApiFestivalOffer) => {
    setTogglingId(offer.id);
    setNotice(null);
    try {
      const nextState = !offer.is_published;
      const updated = await toggleFestivalPublish(offer.id, nextState);
      setFestivals((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setNotice({
        type: 'success',
        text: `"${updated.festival_name_en}" is now ${updated.is_published ? 'Published' : 'Unpublished (Draft)'}.`,
      });
      await refreshPublicOffers();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        setAdmin(null);
        setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
      } else {
        setNotice({
          type: 'error',
          text: err instanceof Error ? err.message : 'Could not update publish status.',
        });
      }
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      await deleteAdminFestival(deleteTarget.id);
      setFestivals((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) {
        setEditorOpen(false);
        setEditingId(null);
      }
      setNotice({ type: 'success', text: `Deleted "${deleteTarget.festival_name_en}".` });
      setDeleteTarget(null);
      await refreshPublicOffers();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        setAdmin(null);
        setDeleteTarget(null);
        setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
      } else {
        setNotice({
          type: 'error',
          text: err instanceof Error ? err.message : 'Could not delete festival offer.',
        });
      }
    } finally {
      setDeleting(false);
    }
  };

  const counts = useMemo(() => {
    const out = { all: festivals.length, live: 0, scheduled: 0, expired: 0, draft: 0 };
    for (const item of festivals) {
      out[getCampaignStatus(item, todayIst)] += 1;
    }
    return out;
  }, [festivals, todayIst]);

  const filteredFestivals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return festivals.filter((item) => {
      if (filterStatus !== 'all' && getCampaignStatus(item, todayIst) !== filterStatus) {
        return false;
      }
      if (!q) return true;
      return (
        item.festival_name_en.toLowerCase().includes(q) ||
        (item.festival_name_hi ?? '').toLowerCase().includes(q) ||
        (item.title_en ?? '').toLowerCase().includes(q) ||
        (item.title_hi ?? '').toLowerCase().includes(q)
      );
    });
  }, [festivals, filterStatus, searchQuery, todayIst]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FCF7ED] text-[#241937] flex items-center justify-center p-6">
        <div className="inline-flex items-center gap-2.5 text-sm font-medium text-[#7B5613]">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>Checking admin session…</span>
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#241937] via-[#2B1F42] to-[#1A112A] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#C89535]/50 bg-[#FFFDF9] p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#241937] border border-[#C89535]/60 flex items-center justify-center text-[#E6C272]">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7B5613]">
              {setupRequired && import.meta.env.DEV
                ? 'ASTRO AARADHYA · LOCAL DEV SETUP'
                : 'ASTRO AARADHYA · PRIVATE ADMIN'}
            </p>
            <h1 className="font-editorial text-2xl font-semibold text-[#241937]">
              {setupRequired && import.meta.env.DEV
                ? 'Create Local Admin Account'
                : 'Festival Manager Login'}
            </h1>
            <p className="text-xs text-[#6E6178]">
              {setupRequired && import.meta.env.DEV
                ? 'One-time setup for local JSON testing. Your password is stored hashed in .local-data/admin.json.'
                : 'Sign in with your administrator credentials to manage banners.'}
            </p>
          </div>

          {(loginError || notice?.type === 'error') && (
            <div
              role="alert"
              className="rounded-xl border border-[#9E4B0F]/45 bg-[#FBF2DF] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#241937]"
            >
              {loginError || notice?.text}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full h-11 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3.5 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete={setupRequired && import.meta.env.DEV ? 'new-password' : 'current-password'}
                required
                minLength={8}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder={setupRequired && import.meta.env.DEV ? 'Min 8 characters' : 'Enter password'}
                className="w-full h-11 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3.5 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
              />
            </div>

            {setupRequired && import.meta.env.DEV && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full h-11 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3.5 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full h-11 rounded-xl bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] disabled:opacity-60 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {loginLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {loginLoading
                  ? setupRequired && import.meta.env.DEV
                    ? 'Creating account…'
                    : 'Signing in…'
                  : setupRequired && import.meta.env.DEV
                    ? 'Create Local Admin'
                    : 'Sign In'}
              </span>
            </button>
          </form>

          <div className="pt-2 text-center border-t border-[#C89535]/20">
            <Link
              to={ROUTES.home}
              className="text-xs font-medium text-[#7B5613] hover:text-[#241937] transition-colors"
            >
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const liveFestivalCount = useMemo(
    () => festivals.filter((f) => getCampaignStatus(f, todayIst) === 'live').length,
    [festivals, todayIst]
  );
  const scheduledFestivalCount = useMemo(
    () => festivals.filter((f) => getCampaignStatus(f, todayIst) === 'scheduled').length,
    [festivals, todayIst]
  );
  const draftFestivalCount = useMemo(
    () => festivals.filter((f) => getCampaignStatus(f, todayIst) === 'draft').length,
    [festivals, todayIst]
  );

  const navGroups: Array<{
    label: string;
    items: Array<{
      id: AdminDashboardTab;
      label: string;
      desc: string;
      icon: typeof Sparkles;
      badge?: number;
    }>;
  }> = [
    {
      label: 'Campaigns & Site',
      items: [
        {
          id: 'festivals',
          label: 'Festivals',
          desc: 'Manage festival banners, strips, popups & side cards.',
          icon: Sparkles,
          badge: liveFestivalCount || undefined,
        },
        {
          id: 'banners',
          label: 'Top Banners',
          desc: 'Edit hero images, page banners, strip & carousel slides.',
          icon: Image,
        },
        {
          id: 'services',
          label: 'Services & Categories',
          desc: 'Add, edit or toggle astrology categories and readings.',
          icon: Layers,
        },
      ],
    },
    {
      label: 'Clients & Content',
      items: [
        {
          id: 'leads',
          label: 'Leads & Inquiries',
          desc: 'Track booking requests, contacts & follow-up notes.',
          icon: Inbox,
        },
        {
          id: 'reviews',
          label: 'Reviews',
          desc: 'Approve, add, edit or feature client testimonials.',
          icon: Star,
        },
        {
          id: 'faqs',
          label: 'FAQs',
          desc: 'Manage service and categorized bilingual questions.',
          icon: HelpCircle,
        },
        {
          id: 'guides',
          label: 'Guides & Articles',
          desc: 'Publish or update Vedic astrology guides and articles.',
          icon: BookOpen,
        },
      ],
    },
    {
      label: 'System',
      items: [
        {
          id: 'settings',
          label: 'Site Settings',
          desc: 'Contact info, WhatsApp, social links & brand details.',
          icon: Settings,
        },
      ],
    },
  ];

  const activeNavMeta =
    navGroups.flatMap((g) => g.items).find((item) => item.id === activeTab) ??
    navGroups[0].items[0];

  const handleSelectNav = (tab: AdminDashboardTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F5EFE4] text-[#241937] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#241937]/60 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Fixed Left Sidebar */}
      <aside
        aria-label="Admin navigation sidebar"
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#241937] text-[#FCF7ED] border-r border-[#C89535]/35 flex flex-col transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="px-5 py-4 border-b border-[#E6C272]/20 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/images/astro-aaradhya-logo.webp"
              alt="Astro Aaradhya"
              className="w-10 h-10 rounded-full object-contain border border-[#E6C272]/60 bg-[#FCF7ED] p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <p className="font-editorial text-sm font-bold tracking-[0.06em] text-[#FCF7ED] truncate">
                ASTRO AARADHYA
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E6C272]">
                Admin Console
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-[#E6C272] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav
          role="tablist"
          aria-label="Admin sections"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
        >
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E6C272]/70">
                {group.label}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#E6C272] text-[#241937] font-semibold shadow-sm'
                        : 'text-[#F5EAD5]/90 hover:bg-white/10 hover:text-[#FCF7ED]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                          isActive
                            ? 'bg-[#241937] text-[#E6C272]'
                            : 'bg-[#1B6B46] text-[#FCF7ED]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#E6C272]/20 space-y-3 bg-[#1C132B]">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#FCF7ED] truncate">{admin.email}</p>
            <p className="text-[11px] text-[#E6C272]/80 mt-0.5">IST Date: {todayIst}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#E6C272]/40 bg-transparent text-[#FCF7ED] hover:bg-[#E6C272] hover:text-[#241937] text-xs font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#C89535]/35 bg-[#FFFDF9]/95 backdrop-blur-sm">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#C89535]/50 bg-[#FCF7ED] text-[#241937] hover:bg-[#F5ECDA] cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="font-editorial text-xl sm:text-2xl font-semibold text-[#241937] leading-tight truncate">
                  {activeNavMeta.label}
                </h1>
                <p className="text-xs text-[#6E6178] truncate hidden sm:block">
                  {activeNavMeta.desc}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={loadAdminList}
                disabled={listLoading}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#C89535]/50 bg-[#FCF7ED] text-[#241937] hover:bg-[#F5ECDA] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${listLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <Link
                to={ROUTES.home}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] text-xs font-semibold"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">View Site</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Quick KPI Overview Row (shown on Festivals home tab) */}
          {activeTab === 'festivals' && (
            <section
              aria-label="Admin overview stats"
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
            >
              <div className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7B5613]">
                  Total Festivals
                </p>
                <p className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#241937] tabular-nums">
                  {festivals.length}
                </p>
              </div>
              <div className="rounded-2xl border border-[#1B6B46]/30 bg-[#F2FAF5] p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B6B46]">
                  Live Now
                </p>
                <p className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#1B6B46] tabular-nums">
                  {liveFestivalCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[#8F7448]/40 bg-[#FBF2DF] p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7B5613]">
                  Scheduled
                </p>
                <p className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#7B5613] tabular-nums">
                  {scheduledFestivalCount}
                </p>
              </div>
              <div className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6E6178]">
                  Drafts
                </p>
                <p className="mt-1 font-editorial text-2xl sm:text-3xl font-bold text-[#433A4B] tabular-nums">
                  {draftFestivalCount}
                </p>
              </div>
            </section>
          )}

        {activeTab === 'services' ? (
          <AdminServicesManager
            onUnauthorized={() => {
              setAdmin(null);
              setFestivals([]);
              setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
            }}
          />
        ) : activeTab === 'banners' ? (
          <AdminBannersManager
            onUnauthorized={() => {
              setAdmin(null);
              setFestivals([]);
              setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
            }}
          />
        ) : activeTab === 'leads' ? (
          <AdminLeadsManager
            onUnauthorized={() => {
              setAdmin(null);
              setFestivals([]);
              setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
            }}
          />
        ) : activeTab === 'reviews' ? (
          <AdminReviewsManager
            onUnauthorized={() => {
              setAdmin(null);
              setFestivals([]);
              setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
            }}
          />
        ) : activeTab === 'faqs' ? (
          <AdminFaqsManager
            onUnauthorized={() => {
              setAdmin(null);
              setFestivals([]);
              setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
            }}
          />
        ) : activeTab === 'guides' ? (
          <AdminGuidesManager
            onUnauthorized={() => {
              setAdmin(null);
              setFestivals([]);
              setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
            }}
          />
        ) : activeTab === 'settings' ? (
          <AdminSiteSettingsManager
            onUnauthorized={() => {
              setAdmin(null);
              setFestivals([]);
              setNotice({ type: 'error', text: 'Your session expired. Please sign in again.' });
            }}
          />
        ) : (
        <>
        {/* Global Feedback Banner */}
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
              {notice.type === 'success' && (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{notice.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
              className="p-1 rounded hover:bg-black/5 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Editor Form Panel */}
        {editorOpen && (
          <section
            aria-labelledby="festival-editor-heading"
            className="rounded-2xl border border-[#C89535]/50 bg-[#FFFDF9] p-5 sm:p-7 shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#C89535]/20">
              <h2
                id="festival-editor-heading"
                className="font-editorial text-xl sm:text-2xl font-semibold text-[#241937]"
              >
                {editingId === null ? 'Add New Festival Offer' : `Edit Festival #${editingId}`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditorOpen(false);
                  setEditingId(null);
                }}
                aria-label="Close editor"
                className="p-2 rounded-full border border-[#8F7448] text-[#241937] hover:bg-[#F5EAD5] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              {/* Bilingual Names */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="f-name-en" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    Festival Name (English) *
                  </label>
                  <input
                    id="f-name-en"
                    type="text"
                    required
                    maxLength={255}
                    value={form.festival_name_en}
                    onChange={(e) => setForm((p) => ({ ...p, festival_name_en: e.target.value }))}
                    placeholder="e.g., Diwali 2027 Special"
                    className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm focus:border-[#241937] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="f-name-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    Festival Name (Hindi)
                  </label>
                  <input
                    id="f-name-hi"
                    type="text"
                    maxLength={255}
                    value={form.festival_name_hi ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, festival_name_hi: e.target.value }))}
                    placeholder="जैसे: दीपावली 2027 विशेष"
                    className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi focus:border-[#241937] focus:outline-none"
                  />
                </div>
              </div>

              {/* Bilingual Titles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="f-title-en" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    Banner Headline (English)
                  </label>
                  <input
                    id="f-title-en"
                    type="text"
                    maxLength={500}
                    value={form.title_en ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, title_en: e.target.value }))}
                    placeholder="Welcome Light & Clarity"
                    className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm focus:border-[#241937] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="f-title-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    Banner Headline (Hindi)
                  </label>
                  <input
                    id="f-title-hi"
                    type="text"
                    maxLength={500}
                    value={form.title_hi ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, title_hi: e.target.value }))}
                    placeholder="स्पष्टता और शुभ शुरुआत"
                    className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi focus:border-[#241937] focus:outline-none"
                  />
                </div>
              </div>

              {/* Bilingual Subtitles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="f-sub-en" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    Description (English)
                  </label>
                  <textarea
                    id="f-sub-en"
                    rows={3}
                    maxLength={2000}
                    value={form.subtitle_en ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, subtitle_en: e.target.value }))}
                    className="w-full rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm focus:border-[#241937] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="f-sub-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    Description (Hindi)
                  </label>
                  <textarea
                    id="f-sub-hi"
                    rows={3}
                    maxLength={2000}
                    value={form.subtitle_hi ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, subtitle_hi: e.target.value }))}
                    className="w-full rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm font-hindi focus:border-[#241937] focus:outline-none"
                  />
                </div>
              </div>

              {/* Dates, Priority & Publish Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                <div>
                  <label htmlFor="f-start" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    Start Date (IST) *
                  </label>
                  <input
                    id="f-start"
                    type="date"
                    required
                    value={form.start_date}
                    onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
                    className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm focus:border-[#241937] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="f-end" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    End Date (IST) *
                  </label>
                  <input
                    id="f-end"
                    type="date"
                    required
                    value={form.end_date}
                    onChange={(e) => setForm((p) => ({ ...p, end_date: e.target.value }))}
                    className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm focus:border-[#241937] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="f-priority" className="block text-xs font-semibold text-[#7B5613] mb-1">
                    Priority (higher shows first)
                  </label>
                  <input
                    id="f-priority"
                    type="number"
                    min={-1000}
                    max={1000}
                    value={form.priority}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, priority: Number(e.target.value || 0) }))
                    }
                    className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm focus:border-[#241937] focus:outline-none"
                  />
                </div>
                <label className="flex items-center gap-2.5 h-10 px-3 rounded-lg border border-[#8F7448] bg-[#FCF7ED] cursor-pointer text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))}
                    className="w-4 h-4 accent-[#1B6B46]"
                  />
                  <span>Publish immediately</span>
                </label>
              </div>

              {/* Image Upload + URL + Preview */}
              <div className="rounded-xl border border-[#C89535]/30 bg-[#FCF7ED] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                      Banner Image (Optional)
                    </p>
                    <p className="text-[11px] text-[#6E6178]">
                      Upload WebP, JPEG, or PNG (max 3 MB). Leave empty for a text-only banner.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] text-xs font-semibold cursor-pointer">
                      {uploading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5 text-[#E6C272]" aria-hidden="true" />
                      )}
                      <span>
                        {uploading
                          ? 'Uploading…'
                          : import.meta.env.DEV
                            ? 'Upload Image (Local)'
                            : 'Upload to Blob'}
                      </span>
                      <input
                        type="file"
                        accept="image/webp,image/jpeg,image/png"
                        disabled={uploading}
                        onChange={handleImageFileChange}
                        className="sr-only"
                      />
                    </label>
                    {form.image_url && (
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, image_url: '' }))}
                        className="min-h-[38px] px-3 py-1.5 rounded-full border border-[#8F7448] text-xs font-medium hover:bg-[#F5EAD5] cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="text"
                  inputMode="url"
                  value={form.image_url ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, image_url: e.target.value }))}
                  placeholder={
                    import.meta.env.DEV
                      ? 'https://... or /api/local-uploads/... (auto-filled after upload)'
                      : 'https://... (auto-filled after upload)'
                  }
                  aria-label="Banner image URL"
                  className="w-full h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-3 text-xs text-[#241937] focus:border-[#241937] focus:outline-none"
                />

                {form.image_url &&
                  (form.image_url.startsWith('https://') ||
                    (import.meta.env.DEV &&
                      (/^\/api\/local-uploads\//.test(form.image_url) ||
                        /^\/src\/assets\/images\//.test(form.image_url)))) && (
                    <div className="overflow-hidden rounded-xl border border-[#8F7448] bg-[#241937] max-w-md aspect-[16/9]">
                      <img
                        src={form.image_url}
                        alt="Banner preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
              </div>

              {/* Placements Checkboxes */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                    Page Placements ({form.placements.length} selected)
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          placements: ALL_PLACEMENTS.map((pl) => pl.id),
                        }))
                      }
                      className="font-semibold text-[#1B6B46] hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <span className="text-[#C89535]">·</span>
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, placements: [] }))}
                      className="font-semibold text-[#7A3E36] hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {ALL_PLACEMENTS.map((pl) => {
                    const checked = form.placements.includes(pl.id);
                    return (
                      <label
                        key={pl.id}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#241937] bg-[#EFEAF5] text-[#241937]'
                            : 'border-[#C89535]/30 bg-[#FCF7ED] text-[#433A4B] hover:border-[#C89535]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePlacement(pl.id)}
                          className="accent-[#241937]"
                        />
                        <span>{pl.label}</span>
                      </label>
                    );
                  })}
                </div>

                {/* 13th Placement Controls: Side Slide-In Card Settings */}
                {form.placements.includes('sideSlideIn') && (
                  <div className="mt-4 rounded-xl border border-[#C89535]/50 bg-[#F7EFE1]/80 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#9E4B0F]">
                          Side Slide-In Card Settings (13th Placement)
                        </p>
                        <p className="text-[11px] text-[#6E6178]">
                          Choose whether the diagonal triangle card slides in from the Left or Right, and which pages display it.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Left / Right Side */}
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-[#241937]">Slide Direction</p>
                        <div className="flex gap-2">
                          {(['left', 'right'] as const).map((dir) => (
                            <button
                              key={dir}
                              type="button"
                              onClick={() =>
                                setSideSlideForm((prev) => ({ ...prev, side: dir }))
                              }
                              className={`flex-1 min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                sideSlideForm.side === dir
                                  ? 'border-[#241937] bg-[#241937] text-[#FCF7ED]'
                                  : 'border-[#C89535]/40 bg-[#FFFDF9] text-[#241937] hover:border-[#C89535]'
                              }`}
                            >
                              {dir === 'left' ? 'Left Side (Recommended)' : 'Right Side'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Page Scope */}
                      <div className="space-y-1.5">
                        <p className="text-xs font-semibold text-[#241937]">Display On Pages</p>
                        <div className="flex gap-2">
                          {(
                            [
                              { id: 'all', label: 'All Pages' },
                              { id: 'selected', label: 'Selected Pages' },
                            ] as const
                          ).map((scope) => (
                            <button
                              key={scope.id}
                              type="button"
                              onClick={() =>
                                setSideSlideForm((prev) => ({ ...prev, pageScope: scope.id }))
                              }
                              className={`flex-1 min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                sideSlideForm.pageScope === scope.id
                                  ? 'border-[#241937] bg-[#241937] text-[#FCF7ED]'
                                  : 'border-[#C89535]/40 bg-[#FFFDF9] text-[#241937] hover:border-[#C89535]'
                              }`}
                            >
                              {scope.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {sideSlideForm.pageScope === 'selected' && (
                      <div className="space-y-2 pt-2 border-t border-[#C89535]/25">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#7B5613]">
                            Select Target Pages ({sideSlideForm.targetPages.length} selected)
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSideSlideForm((prev) => ({
                                ...prev,
                                targetPages: SIDE_SLIDE_PAGE_OPTIONS.map((p) => p.id),
                              }))
                            }
                            className="font-semibold text-[#1B6B46] hover:underline cursor-pointer"
                          >
                            Select All Pages
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                          {SIDE_SLIDE_PAGE_OPTIONS.map((page) => {
                            const checked = sideSlideForm.targetPages.includes(page.id);
                            const togglePage = () => {
                              setSideSlideForm((prev) => {
                                const exists = prev.targetPages.includes(page.id);
                                const next: SideSlidePageKey[] = exists
                                  ? prev.targetPages.filter((id) => id !== page.id)
                                  : [...prev.targetPages, page.id];
                                return { ...prev, targetPages: next };
                              });
                            };
                            return (
                              <label
                                key={page.id}
                                className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer transition-colors ${
                                  checked
                                    ? 'border-[#241937] bg-[#EFEAF5] text-[#241937] font-semibold'
                                    : 'border-[#C89535]/30 bg-[#FFFDF9] text-[#433A4B]'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={togglePage}
                                  className="accent-[#241937]"
                                />
                                <span>{page.label.en}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Save Actions */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] disabled:opacity-60 text-sm font-semibold cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>
                    {editingId === null ? 'Create Festival Offer' : 'Save Changes'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorOpen(false);
                    setEditingId(null);
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-[#8F7448] text-sm font-medium hover:bg-[#F5EAD5] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Toolbar: New Offer + Status Filters + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'live', 'scheduled', 'expired', 'draft'] as const).map((status) => {
              const active = filterStatus === status;
              const labelMap = {
                all: `All (${counts.all})`,
                live: `Live (${counts.live})`,
                scheduled: `Scheduled (${counts.scheduled})`,
                expired: `Expired (${counts.expired})`,
                draft: `Drafts (${counts.draft})`,
              };
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilterStatus(status)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#241937] text-[#FCF7ED] border-[#241937]'
                      : 'bg-[#FFFDF9] text-[#241937] border-[#8F7448] hover:border-[#241937]'
                  }`}
                >
                  {labelMap[status]}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-none sm:w-56">
              <Search
                className="w-4 h-4 text-[#7B5613] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search festivals…"
                aria-label="Search festival offers"
                className="w-full h-10 pl-9 pr-3 rounded-full border border-[#8F7448] bg-[#FFFDF9] text-sm focus:border-[#241937] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Festival</span>
            </button>
          </div>
        </div>

        {/* Festival List */}
        {listLoading && festivals.length === 0 ? (
          <div className="rounded-2xl border border-[#C89535]/30 bg-[#FFFDF9] p-12 text-center text-sm text-[#6E6178]">
            <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-[#7B5613]" aria-hidden="true" />
            Loading festivals…
          </div>
        ) : filteredFestivals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#8F7448] bg-[#FFFDF9] p-10 text-center space-y-3">
            <p className="font-editorial text-lg font-semibold text-[#241937]">
              No matching festival offers found
            </p>
            <p className="text-xs sm:text-sm text-[#6E6178]">
              Click &ldquo;Add Festival&rdquo; to create your first dynamic campaign.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {filteredFestivals.map((offer) => {
              const status = getCampaignStatus(offer, todayIst);
              const badge = STATUS_BADGES[status];
              return (
                <article
                  key={offer.id}
                  data-admin-festival-id={offer.id}
                  className="rounded-2xl border border-[#8F7448] bg-[#FFFDF9] overflow-hidden flex flex-col justify-between shadow-sm"
                >
                  <div>
                    {offer.image_url ? (
                      <div className="relative aspect-[16/9] bg-[#241937] overflow-hidden">
                        <img
                          src={offer.image_url}
                          alt={offer.festival_name_en}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-3 left-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold shadow-sm ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                    ) : (
                      <div className="px-5 pt-4 flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-[11px] text-[#6E6178]">Text-only banner</span>
                      </div>
                    )}

                    <div className="p-5 space-y-2.5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7B5613]">
                          {offer.festival_name_en}
                          {offer.festival_name_hi ? ` · ${offer.festival_name_hi}` : ''}
                        </p>
                        <h3 className="font-editorial text-lg font-semibold text-[#241937] mt-0.5">
                          {offer.title_en || offer.festival_name_en}
                        </h3>
                        {offer.title_hi && (
                          <p className="font-hindi text-sm text-[#433A4B]">{offer.title_hi}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6E6178]">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 text-[#7B5613]" aria-hidden="true" />
                          {offer.start_date} → {offer.end_date}
                        </span>
                        <span>Priority: {offer.priority}</span>
                        <span>{offer.placements.length} placements</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-[#C89535]/20 bg-[#FCF7ED] flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={togglingId === offer.id}
                      onClick={() => handleTogglePublish(offer)}
                      className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                        offer.is_published
                          ? 'bg-[#FBF2DF] text-[#7B5613] border border-[#8F7448] hover:bg-[#F5EAD5]'
                          : 'bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739]'
                      }`}
                    >
                      {offer.is_published ? (
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{offer.is_published ? 'Unpublish' : 'Publish'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(offer)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full border border-[#8F7448] bg-[#FFFDF9] text-[#241937] hover:border-[#241937] text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(offer)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-full border border-[#9E4B0F]/35 bg-[#FFFDF9] text-[#7A3E36] hover:bg-[#F5ECEA] text-xs font-semibold cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        </>
        )}
        </main>
      </div>

      {/* Accessible Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          onClick={handleCloseDelete}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241937]/55 backdrop-blur-[2px] p-4"
        >
          <div
            ref={deleteDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-festival-title"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#C89535]/50 bg-[#FFFDF9] p-6 shadow-2xl space-y-4"
          >
            <h2
              id="delete-festival-title"
              className="font-editorial text-xl font-semibold text-[#241937]"
            >
              Delete Festival Offer?
            </h2>
            <p className="text-sm text-[#433A4B] leading-relaxed">
              Are you sure you want to permanently delete{' '}
              <strong className="text-[#241937]">{deleteTarget.festival_name_en}</strong>? This
              action cannot be undone.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleCloseDelete}
                className="min-h-[40px] px-4 py-2 rounded-full border border-[#8F7448] text-sm font-medium hover:bg-[#F5EAD5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 rounded-full bg-[#9E3524] text-[#FCF7ED] hover:bg-[#822B1D] disabled:opacity-60 text-sm font-semibold cursor-pointer"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{deleting ? 'Deleting…' : 'Delete Permanently'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
