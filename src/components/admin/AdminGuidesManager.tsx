import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useSiteContent } from '@/src/contexts/SiteContentContext';
import type { ManagedGuideRecord } from '@/src/data/siteContentDefaults';
import { uploadFestivalImage } from '@/src/lib/festivalsApi';
import {
  createAdminGuide,
  deleteAdminGuide,
  fetchAdminGuides,
  toggleAdminGuidePublish,
  updateAdminGuide,
  type GuideUpsertPayload,
} from '@/src/lib/siteContentApi';

function emptyGuide(): GuideUpsertPayload {
  return {
    slug: '',
    cluster: 'love',
    clusterLabel: { en: 'Love & Family Approval', hi: 'प्रेम विवाह व सहमति' },
    readTime: { en: '5 min read', hi: '5 मिनट अध्ययन' },
    image: '',
    imageAlt: { en: '', hi: '' },
    targetMarkets: 'India, UK, Canada, USA, UAE',
    primaryKeyword: '',
    title: { en: '', hi: '' },
    seoTitle: { en: '', hi: '' },
    seoDescription: { en: '', hi: '' },
    summary: { en: '', hi: '' },
    sections: [
      {
        heading: { en: '', hi: '' },
        paragraphs: [{ en: '', hi: '' }],
      },
    ],
    faq: {
      q: { en: '', hi: '' },
      a: { en: '', hi: '' },
    },
    relatedServicePath: '/booking',
    relatedServiceLabel: { en: 'Book Private Consultation', hi: 'गोपनीय परामर्श बुक करें' },
    sort_order: 0,
    is_published: true,
  };
}

export function AdminGuidesManager({ onUnauthorized }: { onUnauthorized: () => void }) {
  const { refreshGuides } = useSiteContent();
  const [guides, setGuides] = useState<ManagedGuideRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<GuideUpsertPayload>(emptyGuide);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setGuides(await fetchAdminGuides());
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to load guides.' });
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditingSlug(null);
    setForm({ ...emptyGuide(), sort_order: guides.length });
    setEditorOpen(true);
    setNotice(null);
  };

  const openEdit = (g: ManagedGuideRecord) => {
    setEditingSlug(g.slug);
    setForm({
      slug: g.slug,
      cluster: g.cluster,
      clusterLabel: { ...g.clusterLabel },
      readTime: { ...g.readTime },
      image: g.image,
      imageAlt: { ...g.imageAlt },
      targetMarkets: g.targetMarkets,
      primaryKeyword: g.primaryKeyword,
      title: { ...g.title },
      seoTitle: { ...g.seoTitle },
      seoDescription: { ...g.seoDescription },
      summary: { ...g.summary },
      sections: g.sections.map((s) => ({
        heading: { ...s.heading },
        paragraphs: s.paragraphs.map((p) => ({ ...p })),
      })),
      faq: { q: { ...g.faq.q }, a: { ...g.faq.a } },
      relatedServicePath: g.relatedServicePath,
      relatedServiceLabel: { ...g.relatedServiceLabel },
      sort_order: g.sort_order,
      is_published: g.is_published,
    });
    setEditorOpen(true);
    setNotice(null);
  };

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setNotice(null);
    try {
      const uploaded = await uploadFestivalImage(file);
      setForm((p) => ({ ...p, image: uploaded.url }));
      setNotice({ type: 'success', text: 'Cover image uploaded. Remember to save.' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      if (editingSlug) {
        await updateAdminGuide(editingSlug, form);
      } else {
        await createAdminGuide(form);
      }
      setEditorOpen(false);
      setEditingSlug(null);
      await load();
      await refreshGuides();
      setNotice({ type: 'success', text: editingSlug ? 'Guide updated.' : 'Guide published.' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (g: ManagedGuideRecord) => {
    try {
      await toggleAdminGuidePublish(g.slug, !g.is_published);
      await load();
      await refreshGuides();
      setNotice({ type: 'success', text: `"${g.title.en}" is now ${!g.is_published ? 'Published' : 'Draft'}.` });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Toggle failed.' });
    }
  };

  const handleDelete = async (g: ManagedGuideRecord) => {
    try {
      await deleteAdminGuide(g.slug);
      await load();
      await refreshGuides();
      setNotice({ type: 'success', text: `Deleted "${g.title.en}".` });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#241937]">
            Astrology Guides &amp; Blog Manager
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6178]">
            Publish bilingual SEO articles with cover photos, sections, and quick FAQ callouts.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#1B6B46] text-[#FCF7ED] text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New Guide</span>
        </button>
      </div>

      {notice && (
        <div
          role={notice.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-2.5 text-sm font-medium flex items-center justify-between ${
            notice.type === 'success'
              ? 'border-[#1B6B46]/35 bg-[#E6F4EC] text-[#1B6B46]'
              : 'border-[#9E4B0F]/45 bg-[#FBF2DF] text-[#7A3E36]'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {notice.type === 'success' && <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
            {notice.text}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="cursor-pointer" aria-label="Dismiss">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {editorOpen && (
        <form onSubmit={handleSave} className="rounded-2xl border border-[#C89535]/50 bg-[#FFFDF9] p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-2 border-b border-[#C89535]/20">
            <h3 className="font-editorial text-xl font-semibold text-[#241937]">
              {editingSlug ? `Edit Guide: ${editingSlug}` : 'Create New Guide'}
            </h3>
            <button type="button" onClick={() => setEditorOpen(false)} className="p-1.5 rounded-full border border-[#8F7448] cursor-pointer" aria-label="Close">
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              disabled={Boolean(editingSlug)}
              placeholder="URL slug (optional auto)"
              value={form.slug}
              onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
              className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm disabled:opacity-60"
            />
            <select
              value={form.cluster}
              onChange={(e) => setForm((p) => ({ ...p, cluster: e.target.value as GuideUpsertPayload['cluster'] }))}
              className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm"
            >
              <option value="love">Love &amp; Family</option>
              <option value="marriage">Marriage &amp; Match</option>
              <option value="abroad">Career &amp; Abroad</option>
              <option value="healing">Emotional Healing</option>
            </select>
            <input
              placeholder="Markets (India, UK, Canada...)"
              value={form.targetMarkets}
              onChange={(e) => setForm((p) => ({ ...p, targetMarkets: e.target.value }))}
              className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input required placeholder="Title (EN) *" value={form.title.en} onChange={(e) => setForm((p) => ({ ...p, title: { ...p.title, en: e.target.value } }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
            <input required placeholder="Title (HI) *" value={form.title.hi} onChange={(e) => setForm((p) => ({ ...p, title: { ...p.title, hi: e.target.value } }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi" />
            <textarea required rows={2} placeholder="Summary (EN) *" value={form.summary.en} onChange={(e) => setForm((p) => ({ ...p, summary: { ...p.summary, en: e.target.value } }))} className="rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm" />
            <textarea required rows={2} placeholder="Summary (HI) *" value={form.summary.hi} onChange={(e) => setForm((p) => ({ ...p, summary: { ...p.summary, hi: e.target.value } }))} className="rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm font-hindi" />
          </div>

          <div className="rounded-xl border border-[#C89535]/30 bg-[#FCF7ED] p-3 flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#241937] text-[#FCF7ED] text-xs font-semibold cursor-pointer">
              {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <ImagePlus className="w-3.5 h-3.5 text-[#E6C272]" aria-hidden="true" />}
              <span>{uploading ? 'Uploading…' : 'Upload Cover'}</span>
              <input type="file" accept="image/webp,image/jpeg,image/png" disabled={uploading} onChange={handleUpload} className="sr-only" />
            </label>
            <input placeholder="Cover image URL or local path" value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} className="flex-1 min-w-[200px] h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-3 text-xs" />
          </div>

          {/* Sections */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7B5613]">
                Article Sections ({form.sections.length})
              </p>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    sections: [
                      ...p.sections,
                      { heading: { en: '', hi: '' }, paragraphs: [{ en: '', hi: '' }] },
                    ],
                  }))
                }
                className="text-xs font-semibold text-[#1B6B46] hover:underline cursor-pointer"
              >
                + Add Section
              </button>
            </div>
            {form.sections.map((sec, sIdx) => (
              <div key={sIdx} className="rounded-xl border border-[#C89535]/25 bg-[#FCF7ED] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#241937]">Section {sIdx + 1}</span>
                  {form.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, sections: p.sections.filter((_, i) => i !== sIdx) }))}
                      className="text-xs font-semibold text-[#7A3E36] cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input required placeholder="Heading (EN) *" value={sec.heading.en} onChange={(e) => setForm((p) => ({ ...p, sections: p.sections.map((x, i) => (i === sIdx ? { ...x, heading: { ...x.heading, en: e.target.value } } : x)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-3 text-xs" />
                  <input required placeholder="Heading (HI) *" value={sec.heading.hi} onChange={(e) => setForm((p) => ({ ...p, sections: p.sections.map((x, i) => (i === sIdx ? { ...x, heading: { ...x.heading, hi: e.target.value } } : x)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-3 text-xs font-hindi" />
                </div>
                {sec.paragraphs.map((para, pIdx) => (
                  <div key={pIdx} className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <textarea required rows={2} placeholder="Paragraph (EN) *" value={para.en} onChange={(e) => setForm((p) => ({ ...p, sections: p.sections.map((x, i) => (i === sIdx ? { ...x, paragraphs: x.paragraphs.map((pp, j) => (j === pIdx ? { ...pp, en: e.target.value } : pp)) } : x)) }))} className="rounded-lg border border-[#8F7448] bg-[#FFFDF9] p-2.5 text-xs" />
                    <textarea required rows={2} placeholder="Paragraph (HI) *" value={para.hi} onChange={(e) => setForm((p) => ({ ...p, sections: p.sections.map((x, i) => (i === sIdx ? { ...x, paragraphs: x.paragraphs.map((pp, j) => (j === pIdx ? { ...pp, hi: e.target.value } : pp)) } : x)) }))} className="rounded-lg border border-[#8F7448] bg-[#FFFDF9] p-2.5 text-xs font-hindi" />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Quick FAQ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#C89535]/20">
            <input required placeholder="Article FAQ Question (EN) *" value={form.faq.q.en} onChange={(e) => setForm((p) => ({ ...p, faq: { ...p.faq, q: { ...p.faq.q, en: e.target.value } } }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs" />
            <input required placeholder="Article FAQ Question (HI) *" value={form.faq.q.hi} onChange={(e) => setForm((p) => ({ ...p, faq: { ...p.faq, q: { ...p.faq.q, hi: e.target.value } } }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi" />
            <textarea required rows={2} placeholder="Article FAQ Answer (EN) *" value={form.faq.a.en} onChange={(e) => setForm((p) => ({ ...p, faq: { ...p.faq, a: { ...p.faq.a, en: e.target.value } } }))} className="rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-2.5 text-xs" />
            <textarea required rows={2} placeholder="Article FAQ Answer (HI) *" value={form.faq.a.hi} onChange={(e) => setForm((p) => ({ ...p, faq: { ...p.faq, a: { ...p.faq.a, hi: e.target.value } } }))} className="rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-2.5 text-xs font-hindi" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input placeholder="CTA Route (/booking)" value={form.relatedServicePath} onChange={(e) => setForm((p) => ({ ...p, relatedServicePath: e.target.value }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs" />
            <input required placeholder="CTA Label (EN)" value={form.relatedServiceLabel.en} onChange={(e) => setForm((p) => ({ ...p, relatedServiceLabel: { ...p.relatedServiceLabel, en: e.target.value } }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs" />
            <input required placeholder="CTA Label (HI)" value={form.relatedServiceLabel.hi} onChange={(e) => setForm((p) => ({ ...p, relatedServiceLabel: { ...p.relatedServiceLabel, hi: e.target.value } }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs font-hindi" />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm((p) => ({ ...p, is_published: e.target.checked }))} className="accent-[#1B6B46]" />
              <span>Published</span>
            </label>
            <button type="submit" disabled={saving || uploading} className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#1B6B46] text-[#FCF7ED] text-xs font-semibold cursor-pointer">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span>{editingSlug ? 'Save Guide' : 'Create Guide'}</span>
            </button>
            <button type="button" onClick={() => setEditorOpen(false)} className="h-10 px-5 rounded-full border border-[#8F7448] text-xs font-medium cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#C89535]/30 bg-[#FFFDF9] p-8 text-center text-sm text-[#7B5613]">
          Loading guides…
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {guides.map((g) => (
            <article key={g.slug} className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] overflow-hidden flex flex-col">
              {g.image && (
                <div className="aspect-[16/8] w-full bg-[#241937] overflow-hidden">
                  <img src={g.image} alt={g.title.en} className="w-full h-full object-cover object-top" />
                </div>
              )}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#F5ECDA] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#7B5613]">
                      {g.cluster}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        g.is_published
                          ? 'bg-[#E6F4EC] text-[#1B6B46] border-[#1B6B46]/30'
                          : 'bg-[#EFEAF5] text-[#4A3B63] border-[#5A4B75]/30'
                      }`}
                    >
                      {g.is_published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h3 className="font-editorial text-lg font-semibold text-[#241937] leading-snug">
                    {g.title.en}
                  </h3>
                  <p className="text-xs text-[#6E6178] line-clamp-2">{g.summary.en}</p>
                </div>
                <div className="pt-2 border-t border-[#C89535]/20 flex flex-wrap gap-2">
                  <button type="button" onClick={() => handleToggle(g)} className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#8F7448] text-xs font-semibold cursor-pointer">
                    {g.is_published ? <EyeOff className="w-3.5 h-3.5" aria-hidden="true" /> : <Eye className="w-3.5 h-3.5" aria-hidden="true" />}
                    {g.is_published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" onClick={() => openEdit(g)} className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#8F7448] text-xs font-semibold cursor-pointer">
                    <Edit3 className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(g)} className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#9E4B0F]/35 text-[#7A3E36] text-xs font-semibold cursor-pointer ml-auto">
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
