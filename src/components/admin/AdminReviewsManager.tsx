import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useSiteContent } from '@/src/contexts/SiteContentContext';
import type { ReviewLanguage } from '@/src/data/reviewsSeedData';
import type { ManagedReviewRecord } from '@/src/data/siteContentDefaults';
import {
  createAdminReview,
  deleteAdminReview,
  fetchAdminReviews,
  patchAdminReview,
  updateAdminReview,
} from '@/src/lib/siteContentApi';

interface ReviewFormState {
  name: string;
  city: string;
  country: string;
  language: ReviewLanguage;
  rating: string;
  topic: string;
  comment: string;
  source: 'WhatsApp' | 'Website';
  is_published: boolean;
  is_featured: boolean;
}

const EMPTY_FORM: ReviewFormState = {
  name: '',
  city: '',
  country: 'India',
  language: 'en',
  rating: '5',
  topic: '',
  comment: '',
  source: 'WhatsApp',
  is_published: true,
  is_featured: false,
};

export function AdminReviewsManager({ onUnauthorized }: { onUnauthorized: () => void }) {
  const { refreshReviews } = useSiteContent();
  const [reviews, setReviews] = useState<ManagedReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'pending'>('all');
  const [filterLang, setFilterLang] = useState<'all' | ReviewLanguage>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ReviewFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setReviews(await fetchAdminReviews());
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to load reviews.' });
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    let published = 0;
    let pending = 0;
    for (const r of reviews) {
      if (r.is_published) published += 1;
      else pending += 1;
    }
    return { all: reviews.length, published, pending };
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (filterStatus === 'published' && !r.is_published) return false;
      if (filterStatus === 'pending' && r.is_published) return false;
      if (filterLang !== 'all' && r.language !== filterLang) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.country.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q)
      );
    });
  }, [reviews, filterStatus, filterLang, searchQuery]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
    setNotice(null);
  };

  const openEdit = (r: ManagedReviewRecord) => {
    setEditingId(r.id);
    setForm({
      name: r.name,
      city: r.city,
      country: r.country,
      language: r.language,
      rating: typeof r.rating === 'number' ? String(r.rating) : '',
      topic: r.topic ?? '',
      comment: r.comment,
      source: r.source ?? 'WhatsApp',
      is_published: r.is_published,
      is_featured: r.is_featured,
    });
    setEditorOpen(true);
    setNotice(null);
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const payload = {
      name: form.name.trim(),
      city: form.city.trim(),
      country: form.country.trim(),
      language: form.language,
      rating: form.rating ? Math.min(5, Math.max(1, Number(form.rating))) : null,
      topic: form.topic.trim(),
      comment: form.comment.trim(),
      source: form.source,
      is_published: form.is_published,
      is_featured: form.is_featured,
    };
    try {
      if (editingId) {
        const updated = await updateAdminReview(editingId, payload);
        setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        setNotice({ type: 'success', text: `Updated review by "${updated.name}".` });
      } else {
        const created = await createAdminReview(payload);
        setReviews((prev) => [created, ...prev]);
        setNotice({ type: 'success', text: `Added review by "${created.name}".` });
      }
      setEditorOpen(false);
      setEditingId(null);
      await refreshReviews();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (r: ManagedReviewRecord) => {
    setBusyId(r.id);
    setNotice(null);
    try {
      const updated = await patchAdminReview(r.id, { is_published: !r.is_published });
      setReviews((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setNotice({
        type: 'success',
        text: `"${r.name}" is now ${updated.is_published ? 'Published' : 'Hidden (Pending)'}.`,
      });
      await refreshReviews();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (r: ManagedReviewRecord) => {
    setBusyId(r.id);
    setNotice(null);
    try {
      await deleteAdminReview(r.id);
      setReviews((prev) => prev.filter((item) => item.id !== r.id));
      setNotice({ type: 'success', text: `Deleted review by "${r.name}".` });
      await refreshReviews();
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed.' });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#241937]">
            Client Reviews &amp; Approval Queue
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6178]">
            Manage WhatsApp reviews and approve new visitor submissions before they go live.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add Review</span>
        </button>
      </div>

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-2.5 text-sm font-medium flex items-center justify-between gap-3 ${
            notice.type === 'success'
              ? 'border-[#1B6B46]/35 bg-[#E6F4EC] text-[#1B6B46]'
              : 'border-[#9E4B0F]/45 bg-[#FBF2DF] text-[#7A3E36]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {notice.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
            <span>{notice.text}</span>
          </span>
          <button type="button" onClick={() => setNotice(null)} className="p-1 cursor-pointer" aria-label="Dismiss">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {editorOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#C89535]/50 bg-[#FFFDF9] p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[#C89535]/20">
            <h3 className="font-editorial text-xl font-semibold text-[#241937]">
              {editingId ? 'Edit Review' : 'Add Client Review'}
            </h3>
            <button type="button" onClick={() => setEditorOpen(false)} className="p-1.5 rounded-full border border-[#8F7448] cursor-pointer" aria-label="Close">
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input required placeholder="Client Name *" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
            <input placeholder="City" value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
            <input required placeholder="Country *" value={form.country} onChange={(e) => setForm((p) => ({ ...p, country: e.target.value }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
            <select value={form.language} onChange={(e) => setForm((p) => ({ ...p, language: e.target.value as ReviewLanguage }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm">
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="pa">Punjabi</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={form.rating} onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm">
              <option value="">No star rating</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
            <input placeholder="Topic (optional)" value={form.topic} onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
            <select value={form.source} onChange={(e) => setForm((p) => ({ ...p, source: e.target.value as 'WhatsApp' | 'Website' }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm">
              <option value="WhatsApp">WhatsApp</option>
              <option value="Website">Website</option>
            </select>
          </div>

          <textarea required rows={3} placeholder="Review comment *" value={form.comment} onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))} className="w-full rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm" />

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))} className="accent-[#1B6B46]" />
              <span>Published (visible on website)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setForm((p) => ({ ...p, is_featured: e.target.checked }))} className="accent-[#C89535]" />
              <span>Featured</span>
            </label>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#1B6B46] text-[#FCF7ED] text-xs font-semibold cursor-pointer disabled:opacity-60">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span>{editingId ? 'Save Changes' : 'Create Review'}</span>
            </button>
            <button type="button" onClick={() => setEditorOpen(false)} className="h-10 px-5 rounded-full border border-[#8F7448] text-xs font-medium cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['all', 'published', 'pending'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-semibold border cursor-pointer capitalize ${
                filterStatus === st
                  ? 'bg-[#241937] text-[#FCF7ED] border-[#241937]'
                  : 'bg-[#FFFDF9] text-[#241937] border-[#8F7448]'
              }`}
            >
              {st} ({counts[st]})
            </button>
          ))}
          <select
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value as 'all' | ReviewLanguage)}
            className="h-[34px] rounded-full border border-[#8F7448] bg-[#FFFDF9] px-3 text-xs font-semibold"
          >
            <option value="all">All Languages</option>
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="pa">Punjabi</option>
          </select>
        </div>

        <div className="relative w-full lg:w-60">
          <Search className="w-4 h-4 text-[#7B5613] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reviews…"
            className="w-full h-9 rounded-full border border-[#8F7448] bg-[#FFFDF9] pl-9 pr-3 text-xs focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#C89535]/30 bg-[#FFFDF9] p-10 text-center text-sm text-[#7B5613] inline-flex w-full items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>Loading reviews…</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((r) => (
            <article key={r.id} className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#241937]">{r.name}</span>
                    <span className="rounded-full bg-[#F5ECDA] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#7B5613]">
                      {r.language}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        r.is_published
                          ? 'bg-[#E6F4EC] text-[#1B6B46] border-[#1B6B46]/30'
                          : 'bg-[#FBF2DF] text-[#7B5613] border-[#8F7448]'
                      }`}
                    >
                      {r.is_published ? 'Published' : 'Pending'}
                    </span>
                  </div>
                  {typeof r.rating === 'number' && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7B5613]">
                      <Star className="w-3.5 h-3.5 fill-[#C89535] text-[#C89535]" aria-hidden="true" />
                      {r.rating}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#6E6178]">
                  {[r.city, r.country].filter(Boolean).join(', ')} · {r.source ?? 'WhatsApp'}
                </p>
                <p className="text-xs sm:text-sm text-[#352C40] leading-relaxed">“{r.comment}”</p>
              </div>
              <div className="pt-2 border-t border-[#C89535]/20 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => handleTogglePublish(r)}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#8F7448] text-xs font-semibold hover:bg-[#F5EAD5] cursor-pointer"
                >
                  {r.is_published ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{r.is_published ? 'Hide' : 'Approve'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(r)}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#8F7448] text-xs font-semibold hover:bg-[#F5EAD5] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => handleDelete(r)}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#9E4B0F]/35 text-[#7A3E36] text-xs font-semibold hover:bg-[#F5ECEA] cursor-pointer ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
