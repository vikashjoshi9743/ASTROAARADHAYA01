import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useServiceCatalog } from '@/src/contexts/ServiceCatalogContext';
import { useDialogAccessibility } from '@/src/hooks/useDialogAccessibility';
import { uploadFestivalImage } from '@/src/lib/festivalsApi';
import {
  createAdminCategory,
  createAdminService,
  deleteAdminCategory,
  deleteAdminService,
  fetchAdminServices,
  toggleAdminCategoryActive,
  toggleAdminServiceActive,
  updateAdminCategory,
  updateAdminService,
  type ApiServiceCategoryWithItems,
  type ApiSubServiceRecord,
  type CategoryPayload,
  type SubServicePayload,
} from '@/src/lib/servicesApi';

interface AdminServicesManagerProps {
  onUnauthorized: () => void;
}

type FilterMode = 'all' | 'active' | 'hidden';

type DeleteTarget =
  | { kind: 'category'; item: ApiServiceCategoryWithItems; cascadeWarning: boolean }
  | { kind: 'service'; item: ApiSubServiceRecord; categoryTitle: string };

const EMPTY_CATEGORY_FORM: CategoryPayload = {
  id: '',
  title: { en: '', hi: '' },
  shortTab: { en: '', hi: '' },
  tagline: { en: '', hi: '' },
  description: { en: '', hi: '' },
  photo: '/src/assets/images/astrology_kundli_reading_1797829809676.webp',
  photoAlt: { en: '', hi: '' },
  idealFor: { en: '', hi: '' },
  bookingServiceId: '',
  sort_order: 0,
  is_active: true,
};

function createEmptyServiceForm(categoryId: string, nextOrder = 0): SubServicePayload {
  return {
    id: '',
    category_id: categoryId,
    title: { en: '', hi: '' },
    summary: { en: '', hi: '' },
    chartFocus: { en: '', hi: '' },
    photo: '/src/assets/images/astrology_kundli_reading_1797829809676.webp',
    bookingServiceId: categoryId,
    sort_order: nextOrder,
    is_active: true,
  };
}

function isSafePreviewImageUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^\/api\/local-uploads\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(trimmed)) {
    return !trimmed.includes('..');
  }
  if (/^\/src\/assets\/images\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i.test(trimmed)) {
    return !trimmed.includes('..');
  }
  try {
    return new URL(trimmed).protocol === 'https:';
  } catch {
    return false;
  }
}

export function AdminServicesManager({ onUnauthorized }: AdminServicesManagerProps) {
  const { refresh: refreshPublicCatalog } = useServiceCatalog();

  const [categories, setCategories] = useState<ApiServiceCategoryWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // Category editor state
  const [catEditorOpen, setCatEditorOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState<CategoryPayload>(EMPTY_CATEGORY_FORM);
  const [savingCat, setSavingCat] = useState(false);
  const [uploadingCatPhoto, setUploadingCatPhoto] = useState(false);

  // Service editor state
  const [srvEditorOpen, setSrvEditorOpen] = useState(false);
  const [editingSrvId, setEditingSrvId] = useState<string | null>(null);
  const [srvForm, setSrvForm] = useState<SubServicePayload>(() =>
    createEmptyServiceForm('', 0)
  );
  const [savingSrv, setSavingSrv] = useState(false);
  const [uploadingSrvPhoto, setUploadingSrvPhoto] = useState(false);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const deleteDialogRef = useRef<HTMLDivElement>(null);

  const handleCloseDelete = useCallback(() => {
    if (!deleting) setDeleteTarget(null);
  }, [deleting]);

  useDialogAccessibility(Boolean(deleteTarget), handleCloseDelete, deleteDialogRef);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminServices();
      setCategories(data.categories);
      setExpandedIds((prev) => {
        if (Object.keys(prev).length > 0) return prev;
        const first = data.categories[0]?.id;
        return first ? { [first]: true } : {};
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not load services catalog.',
      });
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const stats = useMemo(() => {
    const totalCategories = categories.length;
    const activeCategories = categories.filter((c) => c.is_active).length;
    const totalServices = categories.reduce((sum, c) => sum + c.services.length, 0);
    const activeServices = categories.reduce(
      (sum, c) => sum + c.services.filter((s) => s.is_active).length,
      0
    );
    return { totalCategories, activeCategories, totalServices, activeServices };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories
      .map((cat) => {
        const catStatusOk =
          filterMode === 'all' ||
          (filterMode === 'active' ? cat.is_active : !cat.is_active);

        const matchingServices = cat.services.filter((srv) => {
          const srvStatusOk =
            filterMode === 'all' ||
            (filterMode === 'active' ? srv.is_active : !srv.is_active);
          if (!srvStatusOk && !q) return false;
          if (!q) return true;
          return (
            srv.title.en.toLowerCase().includes(q) ||
            srv.title.hi.toLowerCase().includes(q) ||
            srv.summary.en.toLowerCase().includes(q) ||
            srv.summary.hi.toLowerCase().includes(q) ||
            srv.chartFocus.en.toLowerCase().includes(q) ||
            srv.chartFocus.hi.toLowerCase().includes(q) ||
            srv.id.toLowerCase().includes(q)
          );
        });

        const catTextMatches =
          !q ||
          cat.title.en.toLowerCase().includes(q) ||
          cat.title.hi.toLowerCase().includes(q) ||
          cat.shortTab.en.toLowerCase().includes(q) ||
          cat.shortTab.hi.toLowerCase().includes(q) ||
          cat.id.toLowerCase().includes(q);

        if (q) {
          if (catTextMatches && catStatusOk) {
            return cat;
          }
          if (matchingServices.length > 0) {
            return { ...cat, services: matchingServices };
          }
          return null;
        }

        if (!catStatusOk) {
          if (filterMode === 'hidden' && matchingServices.length > 0) {
            return { ...cat, services: matchingServices };
          }
          return null;
        }
        return filterMode === 'all' ? cat : { ...cat, services: matchingServices };
      })
      .filter((c): c is ApiServiceCategoryWithItems => c !== null);
  }, [categories, filterMode, searchQuery]);

  const toggleExpand = (catId: string) => {
    setExpandedIds((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  const openCreateCategory = () => {
    setEditingCatId(null);
    setSrvEditorOpen(false);
    setCatForm({
      ...EMPTY_CATEGORY_FORM,
      sort_order: categories.length,
    });
    setCatEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditCategory = (cat: ApiServiceCategoryWithItems) => {
    setEditingCatId(cat.id);
    setSrvEditorOpen(false);
    setCatForm({
      id: cat.id,
      title: { ...cat.title },
      shortTab: { ...cat.shortTab },
      tagline: { ...cat.tagline },
      description: { ...cat.description },
      photo: cat.photo,
      photoAlt: { ...cat.photoAlt },
      idealFor: { ...cat.idealFor },
      bookingServiceId: cat.bookingServiceId,
      sort_order: cat.sort_order,
      is_active: cat.is_active,
    });
    setCatEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCreateService = (cat: ApiServiceCategoryWithItems) => {
    setEditingSrvId(null);
    setCatEditorOpen(false);
    setSrvForm(createEmptyServiceForm(cat.id, cat.services.length));
    setSrvEditorOpen(true);
    setExpandedIds((prev) => ({ ...prev, [cat.id]: true }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditService = (srv: ApiSubServiceRecord) => {
    setEditingSrvId(srv.id);
    setCatEditorOpen(false);
    setSrvForm({
      id: srv.id,
      category_id: srv.category_id,
      title: { ...srv.title },
      summary: { ...srv.summary },
      chartFocus: { ...srv.chartFocus },
      photo: srv.photo,
      bookingServiceId: srv.bookingServiceId,
      sort_order: srv.sort_order,
      is_active: srv.is_active,
    });
    setSrvEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePhotoUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    target: 'category' | 'service'
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (target === 'category') setUploadingCatPhoto(true);
    else setUploadingSrvPhoto(true);
    setNotice(null);
    try {
      const uploaded = await uploadFestivalImage(file);
      if (target === 'category') {
        setCatForm((prev) => ({ ...prev, photo: uploaded.url }));
      } else {
        setSrvForm((prev) => ({ ...prev, photo: uploaded.url }));
      }
      setNotice({ type: 'success', text: 'Photo uploaded locally. Save to apply.' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Photo upload failed.',
      });
    } finally {
      if (target === 'category') setUploadingCatPhoto(false);
      else setUploadingSrvPhoto(false);
    }
  };

  const handleSaveCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!catForm.title.en.trim() || !catForm.title.hi.trim()) {
      setNotice({
        type: 'error',
        text: 'Please fill both English and Hindi category titles.',
      });
      return;
    }
    setSavingCat(true);
    setNotice(null);
    try {
      const payload: CategoryPayload = {
        ...catForm,
        id: editingCatId ? undefined : catForm.id?.trim() || undefined,
      };
      if (editingCatId) {
        await updateAdminCategory(editingCatId, payload);
        setNotice({ type: 'success', text: `Category "${catForm.title.en}" updated.` });
      } else {
        const created = await createAdminCategory(payload);
        setExpandedIds((prev) => ({ ...prev, [created.id]: true }));
        setNotice({ type: 'success', text: `Category "${created.title.en}" created.` });
      }
      setCatEditorOpen(false);
      setEditingCatId(null);
      await loadCatalog();
      await refreshPublicCatalog();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save category.',
      });
    } finally {
      setSavingCat(false);
    }
  };

  const handleSaveService = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!srvForm.category_id) {
      setNotice({ type: 'error', text: 'Please select a category.' });
      return;
    }
    if (!srvForm.title.en.trim() || !srvForm.title.hi.trim()) {
      setNotice({
        type: 'error',
        text: 'Please fill both English and Hindi service titles.',
      });
      return;
    }
    setSavingSrv(true);
    setNotice(null);
    try {
      const payload: SubServicePayload = {
        ...srvForm,
        id: editingSrvId ? undefined : srvForm.id?.trim() || undefined,
      };
      if (editingSrvId) {
        await updateAdminService(editingSrvId, payload);
        setNotice({ type: 'success', text: `Service "${srvForm.title.en}" updated.` });
      } else {
        const created = await createAdminService(payload);
        setExpandedIds((prev) => ({ ...prev, [created.category_id]: true }));
        setNotice({ type: 'success', text: `Service "${created.title.en}" added.` });
      }
      setSrvEditorOpen(false);
      setEditingSrvId(null);
      await loadCatalog();
      await refreshPublicCatalog();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not save service.',
      });
    } finally {
      setSavingSrv(false);
    }
  };

  const handleToggleCategory = async (cat: ApiServiceCategoryWithItems) => {
    setBusyId(`cat:${cat.id}`);
    setNotice(null);
    try {
      await toggleAdminCategoryActive(cat.id, !cat.is_active);
      setNotice({
        type: 'success',
        text: `"${cat.title.en}" is now ${!cat.is_active ? 'visible on the website' : 'hidden'}.`,
      });
      await loadCatalog();
      await refreshPublicCatalog();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not update category visibility.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleService = async (srv: ApiSubServiceRecord) => {
    setBusyId(`srv:${srv.id}`);
    setNotice(null);
    try {
      await toggleAdminServiceActive(srv.id, !srv.is_active);
      setNotice({
        type: 'success',
        text: `"${srv.title.en}" is now ${!srv.is_active ? 'visible on the website' : 'hidden'}.`,
      });
      await loadCatalog();
      await refreshPublicCatalog();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not update service visibility.',
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setNotice(null);
    try {
      if (deleteTarget.kind === 'category') {
        const res = await deleteAdminCategory(
          deleteTarget.item.id,
          deleteTarget.cascadeWarning
        );
        setNotice({
          type: 'success',
          text:
            res.deletedServicesCount > 0
              ? `Deleted "${deleteTarget.item.title.en}" and ${res.deletedServicesCount} linked service(s).`
              : `Deleted category "${deleteTarget.item.title.en}".`,
        });
      } else {
        await deleteAdminService(deleteTarget.item.id);
        setNotice({
          type: 'success',
          text: `Deleted service "${deleteTarget.item.title.en}".`,
        });
      }
      setDeleteTarget(null);
      await loadCatalog();
      await refreshPublicCatalog();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
        return;
      }
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const catPreviewUrl = isSafePreviewImageUrl(catForm.photo) ? catForm.photo : '';
  const srvPreviewUrl = isSafePreviewImageUrl(srvForm.photo) ? srvForm.photo : '';

  return (
    <div className="space-y-6">
      {/* Feedback Notice */}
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

      {/* Category Editor Form */}
      {catEditorOpen && (
        <section
          aria-labelledby="category-editor-heading"
          className="rounded-2xl border border-[#C89535]/55 bg-[#FFFDF9] p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#C89535]/20">
            <h2
              id="category-editor-heading"
              className="font-editorial text-xl font-semibold text-[#241937]"
            >
              {editingCatId ? `Edit Category (${editingCatId})` : 'Add New Service Category'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setCatEditorOpen(false);
                setEditingCatId(null);
              }}
              aria-label="Close category editor"
              className="p-2 rounded-full border border-[#8F7448] text-[#241937] hover:bg-[#F5EAD5] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Title (English) *
                </label>
                <input
                  type="text"
                  required
                  value={catForm.title.en}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      title: { ...prev.title, en: e.target.value },
                    }))
                  }
                  placeholder="e.g., Vastu & Home Harmony"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Title (Hindi) *
                </label>
                <input
                  type="text"
                  required
                  value={catForm.title.hi}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      title: { ...prev.title, hi: e.target.value },
                    }))
                  }
                  placeholder="जैसे: वास्तु और घर की शांति"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Short Tab Label (English)
                </label>
                <input
                  type="text"
                  value={catForm.shortTab?.en ?? ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      shortTab: { en: e.target.value, hi: prev.shortTab?.hi ?? '' },
                    }))
                  }
                  placeholder="e.g., Vastu"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Short Tab Label (Hindi)
                </label>
                <input
                  type="text"
                  value={catForm.shortTab?.hi ?? ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      shortTab: { en: prev.shortTab?.en ?? '', hi: e.target.value },
                    }))
                  }
                  placeholder="जैसे: वास्तु"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Tagline (English)
                </label>
                <input
                  type="text"
                  value={catForm.tagline?.en ?? ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      tagline: { en: e.target.value, hi: prev.tagline?.hi ?? '' },
                    }))
                  }
                  placeholder="Short emotional subtitle"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Tagline (Hindi)
                </label>
                <input
                  type="text"
                  value={catForm.tagline?.hi ?? ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      tagline: { en: prev.tagline?.en ?? '', hi: e.target.value },
                    }))
                  }
                  placeholder="संक्षिप्त हिंदी उपशीर्षक"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Description (English)
                </label>
                <textarea
                  rows={2}
                  value={catForm.description?.en ?? ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      description: { en: e.target.value, hi: prev.description?.hi ?? '' },
                    }))
                  }
                  placeholder="Full category overview shown on Services & Home"
                  className="w-full rounded-xl border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Description (Hindi)
                </label>
                <textarea
                  rows={2}
                  value={catForm.description?.hi ?? ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      description: { en: prev.description?.en ?? '', hi: e.target.value },
                    }))
                  }
                  placeholder="श्रेणी का हिंदी विवरण"
                  className="w-full rounded-xl border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm font-hindi text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Ideal For (English)
                </label>
                <input
                  type="text"
                  value={catForm.idealFor?.en ?? ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      idealFor: { en: e.target.value, hi: prev.idealFor?.hi ?? '' },
                    }))
                  }
                  placeholder="e.g., Women seeking home peace & positivity"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Ideal For (Hindi)
                </label>
                <input
                  type="text"
                  value={catForm.idealFor?.hi ?? ''}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      idealFor: { en: prev.idealFor?.en ?? '', hi: e.target.value },
                    }))
                  }
                  placeholder="जैसे: घर में शांति और सकारात्मकता चाहने वाली महिलाएँ"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>
            </div>

            {/* Category Photo & Meta */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start pt-2 border-t border-[#C89535]/20">
              <div className="md:col-span-6 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                  Category Image URL or Local Upload
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={catForm.photo}
                    onChange={(e) => setCatForm((prev) => ({ ...prev, photo: e.target.value }))}
                    placeholder="/src/assets/images/... or https://..."
                    className="flex-1 min-w-[200px] h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs text-[#241937] focus:border-[#241937] focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-[#8F7448] bg-[#F5ECDA] hover:bg-[#EDE0C6] text-xs font-semibold text-[#241937] cursor-pointer whitespace-nowrap">
                    {uploadingCatPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{uploadingCatPhoto ? 'Uploading…' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="sr-only"
                      disabled={uploadingCatPhoto}
                      onChange={(e) => void handlePhotoUpload(e, 'category')}
                    />
                  </label>
                </div>
                {catPreviewUrl && (
                  <img
                    src={catPreviewUrl}
                    alt="Category preview"
                    className="w-32 h-24 rounded-xl object-cover border border-[#8F7448]/60 bg-[#F5ECDA]"
                  />
                )}
              </div>

              <div className="md:col-span-3 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                  Slug ID (optional)
                </label>
                <input
                  type="text"
                  disabled={Boolean(editingCatId)}
                  value={catForm.id ?? ''}
                  onChange={(e) => setCatForm((prev) => ({ ...prev, id: e.target.value }))}
                  placeholder="auto-generated"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs text-[#241937] disabled:opacity-60 focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div className="md:col-span-3 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={catForm.sort_order ?? 0}
                  onChange={(e) =>
                    setCatForm((prev) => ({
                      ...prev,
                      sort_order: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#C89535]/20">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#241937] cursor-pointer">
                <input
                  type="checkbox"
                  checked={catForm.is_active ?? true}
                  onChange={(e) =>
                    setCatForm((prev) => ({ ...prev, is_active: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#1B6B46]"
                />
                <span>Visible on live website</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCatEditorOpen(false);
                    setEditingCatId(null);
                  }}
                  className="h-10 px-4 rounded-full border border-[#8F7448] bg-[#FFFDF9] text-xs font-semibold text-[#241937] hover:bg-[#F5EAD5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCat}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] disabled:opacity-60 text-xs font-semibold cursor-pointer"
                >
                  {savingCat && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>{editingCatId ? 'Update Category' : 'Save Category'}</span>
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* Sub-Service Editor Form */}
      {srvEditorOpen && (
        <section
          aria-labelledby="service-editor-heading"
          className="rounded-2xl border border-[#4B2E8A]/40 bg-[#FFFDF9] p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#C89535]/20">
            <h2
              id="service-editor-heading"
              className="font-editorial text-xl font-semibold text-[#241937]"
            >
              {editingSrvId ? `Edit Service (${editingSrvId})` : 'Add New Service'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setSrvEditorOpen(false);
                setEditingSrvId(null);
              }}
              aria-label="Close service editor"
              className="p-2 rounded-full border border-[#8F7448] text-[#241937] hover:bg-[#F5EAD5] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSaveService} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Category *
                </label>
                <select
                  required
                  value={srvForm.category_id}
                  onChange={(e) =>
                    setSrvForm((prev) => ({ ...prev, category_id: e.target.value }))
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title.en} ({cat.title.hi})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Service Title (English) *
                </label>
                <input
                  type="text"
                  required
                  value={srvForm.title.en}
                  onChange={(e) =>
                    setSrvForm((prev) => ({
                      ...prev,
                      title: { ...prev.title, en: e.target.value },
                    }))
                  }
                  placeholder="e.g., Home Vastu Audit"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Service Title (Hindi) *
                </label>
                <input
                  type="text"
                  required
                  value={srvForm.title.hi}
                  onChange={(e) =>
                    setSrvForm((prev) => ({
                      ...prev,
                      title: { ...prev.title, hi: e.target.value },
                    }))
                  }
                  placeholder="जैसे: गृह वास्तु परामर्श"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Chart Focus (English)
                </label>
                <input
                  type="text"
                  value={srvForm.chartFocus?.en ?? ''}
                  onChange={(e) =>
                    setSrvForm((prev) => ({
                      ...prev,
                      chartFocus: { en: e.target.value, hi: prev.chartFocus?.hi ?? '' },
                    }))
                  }
                  placeholder="e.g., 4th House & Directions"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Chart Focus (Hindi)
                </label>
                <input
                  type="text"
                  value={srvForm.chartFocus?.hi ?? ''}
                  onChange={(e) =>
                    setSrvForm((prev) => ({
                      ...prev,
                      chartFocus: { en: prev.chartFocus?.en ?? '', hi: e.target.value },
                    }))
                  }
                  placeholder="जैसे: चतुर्थ भाव व दिशा विश्लेषण"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Summary (English)
                </label>
                <textarea
                  rows={2}
                  value={srvForm.summary?.en ?? ''}
                  onChange={(e) =>
                    setSrvForm((prev) => ({
                      ...prev,
                      summary: { en: e.target.value, hi: prev.summary?.hi ?? '' },
                    }))
                  }
                  placeholder="Brief explanation of this reading"
                  className="w-full rounded-xl border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613] mb-1">
                  Summary (Hindi)
                </label>
                <textarea
                  rows={2}
                  value={srvForm.summary?.hi ?? ''}
                  onChange={(e) =>
                    setSrvForm((prev) => ({
                      ...prev,
                      summary: { en: prev.summary?.en ?? '', hi: e.target.value },
                    }))
                  }
                  placeholder="इस परामर्श का संक्षिप्त विवरण"
                  className="w-full rounded-xl border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm font-hindi text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start pt-2 border-t border-[#C89535]/20">
              <div className="md:col-span-6 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                  Service Photo URL or Local Upload
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={srvForm.photo}
                    onChange={(e) => setSrvForm((prev) => ({ ...prev, photo: e.target.value }))}
                    placeholder="/src/assets/images/... or https://..."
                    className="flex-1 min-w-[200px] h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs text-[#241937] focus:border-[#241937] focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border border-[#8F7448] bg-[#F5ECDA] hover:bg-[#EDE0C6] text-xs font-semibold text-[#241937] cursor-pointer whitespace-nowrap">
                    {uploadingSrvPhoto ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{uploadingSrvPhoto ? 'Uploading…' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/webp,image/jpeg,image/png"
                      className="sr-only"
                      disabled={uploadingSrvPhoto}
                      onChange={(e) => void handlePhotoUpload(e, 'service')}
                    />
                  </label>
                </div>
                {srvPreviewUrl && (
                  <img
                    src={srvPreviewUrl}
                    alt="Service preview"
                    className="w-28 h-20 rounded-xl object-cover border border-[#8F7448]/60 bg-[#F5ECDA]"
                  />
                )}
              </div>

              <div className="md:col-span-3 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                  Slug ID (optional)
                </label>
                <input
                  type="text"
                  disabled={Boolean(editingSrvId)}
                  value={srvForm.id ?? ''}
                  onChange={(e) => setSrvForm((prev) => ({ ...prev, id: e.target.value }))}
                  placeholder="auto-generated"
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs text-[#241937] disabled:opacity-60 focus:border-[#241937] focus:outline-none"
                />
              </div>

              <div className="md:col-span-3 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                  Display Order
                </label>
                <input
                  type="number"
                  min={0}
                  max={9999}
                  value={srvForm.sort_order ?? 0}
                  onChange={(e) =>
                    setSrvForm((prev) => ({
                      ...prev,
                      sort_order: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full h-10 rounded-xl border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#C89535]/20">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[#241937] cursor-pointer">
                <input
                  type="checkbox"
                  checked={srvForm.is_active ?? true}
                  onChange={(e) =>
                    setSrvForm((prev) => ({ ...prev, is_active: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#1B6B46]"
                />
                <span>Visible on live website</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSrvEditorOpen(false);
                    setEditingSrvId(null);
                  }}
                  className="h-10 px-4 rounded-full border border-[#8F7448] bg-[#FFFDF9] text-xs font-semibold text-[#241937] hover:bg-[#F5EAD5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSrv}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] disabled:opacity-60 text-xs font-semibold cursor-pointer"
                >
                  {savingSrv && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>{editingSrvId ? 'Update Service' : 'Save Service'}</span>
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7B5613]">
            Total Categories
          </p>
          <p className="font-editorial text-2xl font-semibold text-[#241937] mt-1 tabular-nums">
            {stats.totalCategories}
          </p>
        </div>
        <div className="rounded-2xl border border-[#1B6B46]/30 bg-[#E6F4EC]/70 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1B6B46]">
            Active Categories
          </p>
          <p className="font-editorial text-2xl font-semibold text-[#1B6B46] mt-1 tabular-nums">
            {stats.activeCategories}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7B5613]">
            Total Services
          </p>
          <p className="font-editorial text-2xl font-semibold text-[#241937] mt-1 tabular-nums">
            {stats.totalServices}
          </p>
        </div>
        <div className="rounded-2xl border border-[#4B2E8A]/25 bg-[#F4EEF9] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4B2E8A]">
            Live Services
          </p>
          <p className="font-editorial text-2xl font-semibold text-[#4B2E8A] mt-1 tabular-nums">
            {stats.activeServices}
          </p>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search
              className="w-4 h-4 text-[#7B5613] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search category or service (EN / HI)…"
              className="w-full h-10 rounded-full border border-[#8F7448] bg-[#FCF7ED] pl-9 pr-4 text-xs sm:text-sm text-[#241937] focus:border-[#241937] focus:outline-none"
            />
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-[#8F7448]/60 bg-[#FCF7ED] p-1">
            {(['all', 'active', 'hidden'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={`h-8 px-3 rounded-full text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  filterMode === mode
                    ? 'bg-[#241937] text-[#FCF7ED]'
                    : 'text-[#433A4B] hover:text-[#241937]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadCatalog()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full border border-[#8F7448] bg-[#FFFDF9] hover:bg-[#F5EAD5] text-xs font-semibold text-[#241937] cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Reload</span>
          </button>
          <button
            type="button"
            onClick={openCreateCategory}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#241937] text-[#FCF7ED] hover:bg-[#352650] text-xs font-semibold cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* Category & Sub-Service Accordion List */}
      {loading ? (
        <div className="rounded-2xl border border-[#C89535]/30 bg-[#FFFDF9] p-10 text-center text-sm text-[#7B5613] inline-flex w-full items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>Loading services & categories…</span>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="rounded-2xl border border-[#C89535]/30 bg-[#FFFDF9] p-10 text-center space-y-2">
          <p className="font-editorial text-lg font-semibold text-[#241937]">
            No matching categories or services found
          </p>
          <p className="text-xs text-[#6E6178]">
            Try clearing your search or click &ldquo;Add Category&rdquo; to create a new one.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCategories.map((cat) => {
            const isExpanded = Boolean(expandedIds[cat.id] || searchQuery.trim().length > 0);
            const isCatBusy = busyId === `cat:${cat.id}`;

            return (
              <article
                key={cat.id}
                className={`rounded-2xl border bg-[#FFFDF9] overflow-hidden transition-colors ${
                  cat.is_active ? 'border-[#C89535]/45' : 'border-[#9E4B0F]/35 bg-[#FAF4EB]'
                }`}
              >
                {/* Category Header Row */}
                <div className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => toggleExpand(cat.id)}
                    aria-expanded={isExpanded}
                    className="flex items-center gap-3 min-w-0 text-left flex-1 cursor-pointer"
                  >
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#8F7448]/60 bg-[#FCF7ED] text-[#241937] shrink-0">
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>

                    <img
                      src={cat.photo}
                      alt={cat.photoAlt.en || cat.title.en}
                      className="w-16 h-12 rounded-xl object-cover border border-[#8F7448]/40 bg-[#F5ECDA] shrink-0"
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-editorial text-lg font-semibold text-[#241937] truncate">
                          {cat.title.en}
                        </h3>
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-[0.06em] px-2 py-0.5 rounded-full border ${
                            cat.is_active
                              ? 'bg-[#E6F4EC] text-[#1B6B46] border-[#1B6B46]/35'
                              : 'bg-[#F5ECEA] text-[#7A3E36] border-[#9E4B0F]/35'
                          }`}
                        >
                          {cat.is_active ? 'Active' : 'Hidden'}
                        </span>
                        <span className="text-[11px] font-medium text-[#7B5613] tabular-nums">
                          #{cat.sort_order} · {cat.services.length} services
                        </span>
                      </div>
                      <p className="text-xs text-[#6E6178] font-hindi truncate mt-0.5">
                        {cat.title.hi} · <span className="font-mono text-[11px]">{cat.id}</span>
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openCreateService(cat)}
                      className="inline-flex items-center gap-1 h-9 px-3 rounded-full bg-[#4B2E8A] text-[#FCF7ED] hover:bg-[#3A2270] text-xs font-semibold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Add Service</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleToggleCategory(cat)}
                      disabled={isCatBusy}
                      className="inline-flex items-center gap-1 h-9 px-3 rounded-full border border-[#8F7448] bg-[#FFFDF9] hover:bg-[#F5EAD5] text-xs font-semibold text-[#241937] cursor-pointer disabled:opacity-60"
                    >
                      {isCatBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : cat.is_active ? (
                        <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{cat.is_active ? 'Hide' : 'Show'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditCategory(cat)}
                      className="inline-flex items-center gap-1 h-9 px-3 rounded-full border border-[#8F7448] bg-[#FFFDF9] hover:bg-[#F5EAD5] text-xs font-semibold text-[#241937] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setDeleteTarget({
                          kind: 'category',
                          item: cat,
                          cascadeWarning: cat.services.length > 0,
                        })
                      }
                      aria-label={`Delete category ${cat.title.en}`}
                      className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[#9E4B0F]/45 text-[#7A3E36] hover:bg-[#F5ECEA] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Nested Services List */}
                {isExpanded && (
                  <div className="border-t border-[#C89535]/20 bg-[#FCF7ED]/70 px-4 sm:px-5 py-4 space-y-2.5">
                    {cat.services.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#8F7448]/60 bg-[#FFFDF9] p-5 text-center space-y-2">
                        <p className="text-xs text-[#6E6178]">
                          No services in this category yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => openCreateService(cat)}
                          className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[#241937] text-[#FCF7ED] text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add First Service</span>
                        </button>
                      </div>
                    ) : (
                      cat.services.map((srv) => {
                        const isSrvBusy = busyId === `srv:${srv.id}`;
                        return (
                          <div
                            key={srv.id}
                            className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              srv.is_active
                                ? 'border-[#8F7448]/35 bg-[#FFFDF9]'
                                : 'border-[#9E4B0F]/30 bg-[#F7F0E6]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={srv.photo}
                                alt={srv.title.en}
                                className="w-12 h-10 rounded-lg object-cover border border-[#8F7448]/30 bg-[#F5ECDA] shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p className="text-sm font-semibold text-[#241937] truncate">
                                    {srv.title.en}
                                  </p>
                                  <span
                                    className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-full border ${
                                      srv.is_active
                                        ? 'bg-[#E6F4EC] text-[#1B6B46] border-[#1B6B46]/30'
                                        : 'bg-[#F5ECEA] text-[#7A3E36] border-[#9E4B0F]/30'
                                    }`}
                                  >
                                    {srv.is_active ? 'Live' : 'Hidden'}
                                  </span>
                                  <span className="text-[11px] text-[#7B5613] tabular-nums">
                                    #{srv.sort_order}
                                  </span>
                                </div>
                                <p className="text-xs text-[#6E6178] font-hindi truncate">
                                  {srv.title.hi}
                                  {srv.chartFocus.en ? ` · ${srv.chartFocus.en}` : ''}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => void handleToggleService(srv)}
                                disabled={isSrvBusy}
                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-full border border-[#8F7448]/60 bg-[#FCF7ED] hover:bg-[#F5EAD5] text-[11px] font-semibold text-[#241937] cursor-pointer disabled:opacity-60"
                              >
                                {isSrvBusy ? (
                                  <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                                ) : srv.is_active ? (
                                  <EyeOff className="w-3 h-3" aria-hidden="true" />
                                ) : (
                                  <Eye className="w-3 h-3" aria-hidden="true" />
                                )}
                                <span>{srv.is_active ? 'Hide' : 'Show'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditService(srv)}
                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-full border border-[#8F7448]/60 bg-[#FCF7ED] hover:bg-[#F5EAD5] text-[11px] font-semibold text-[#241937] cursor-pointer"
                              >
                                <Edit3 className="w-3 h-3" aria-hidden="true" />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setDeleteTarget({
                                    kind: 'service',
                                    item: srv,
                                    categoryTitle: cat.title.en,
                                  })
                                }
                                aria-label={`Delete service ${srv.title.en}`}
                                className="inline-flex items-center justify-center h-8 w-8 rounded-full border border-[#9E4B0F]/40 text-[#7A3E36] hover:bg-[#F5ECEA] cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#241937]/50 backdrop-blur-[2px] p-4"
          onClick={handleCloseDelete}
        >
          <div
            ref={deleteDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-catalog-dialog-title"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-[#9E4B0F]/45 bg-[#FFFDF9] p-6 shadow-2xl space-y-4"
          >
            <h3
              id="delete-catalog-dialog-title"
              className="font-editorial text-xl font-semibold text-[#241937]"
            >
              {deleteTarget.kind === 'category'
                ? 'Delete Service Category?'
                : 'Delete Service?'}
            </h3>
            <p className="text-sm text-[#433A4B]">
              {deleteTarget.kind === 'category' ? (
                deleteTarget.cascadeWarning ? (
                  <>
                    Category <strong>{deleteTarget.item.title.en}</strong> still contains{' '}
                    <strong>{deleteTarget.item.services.length} service(s)</strong>. Deleting it
                    will permanently remove the category and all services inside it.
                  </>
                ) : (
                  <>
                    Permanently delete category <strong>{deleteTarget.item.title.en}</strong>?
                  </>
                )
              ) : (
                <>
                  Permanently delete service <strong>{deleteTarget.item.title.en}</strong> from{' '}
                  <strong>{deleteTarget.categoryTitle}</strong>?
                </>
              )}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleCloseDelete}
                className="h-10 px-4 rounded-full border border-[#8F7448] bg-[#FFFDF9] text-xs font-semibold text-[#241937] hover:bg-[#F5EAD5] cursor-pointer disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#7A3E36] text-[#FCF7ED] hover:bg-[#612F28] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                <span>
                  {deleteTarget.kind === 'category' && deleteTarget.cascadeWarning
                    ? 'Delete Category & Services'
                    : 'Confirm Delete'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
