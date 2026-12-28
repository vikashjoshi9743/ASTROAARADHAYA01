import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Edit3, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useSiteContent } from '@/src/contexts/SiteContentContext';
import type {
  ManagedCategorizedFaqRecord,
  ManagedServiceFaqRecord,
} from '@/src/data/siteContentDefaults';
import type { CategorizedFaqItem } from '@/src/data/womenSanctuaryData';
import {
  createAdminCategorizedFaq,
  createAdminServiceFaq,
  deleteAdminCategorizedFaq,
  deleteAdminServiceFaq,
  fetchAdminFaqs,
  updateAdminCategorizedFaq,
  updateAdminServiceFaq,
} from '@/src/lib/siteContentApi';

interface FaqFormState {
  category: CategorizedFaqItem['category'];
  questionEn: string;
  questionHi: string;
  answerEn: string;
  answerHi: string;
  sort_order: number;
  is_active: boolean;
}

const EMPTY_FORM: FaqFormState = {
  category: 'privacy',
  questionEn: '',
  questionHi: '',
  answerEn: '',
  answerHi: '',
  sort_order: 0,
  is_active: true,
};

export function AdminFaqsManager({ onUnauthorized }: { onUnauthorized: () => void }) {
  const { refreshFaqs } = useSiteContent();
  const [group, setGroup] = useState<'service' | 'categorized'>('service');
  const [serviceFaqs, setServiceFaqs] = useState<ManagedServiceFaqRecord[]>([]);
  const [categorizedFaqs, setCategorizedFaqs] = useState<ManagedCategorizedFaqRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FaqFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminFaqs();
      setServiceFaqs(data.serviceFaqs);
      setCategorizedFaqs(data.categorizedFaqs);
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to load FAQs.' });
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  const activeList = group === 'service' ? serviceFaqs : categorizedFaqs;

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sort_order: activeList.length });
    setEditorOpen(true);
    setNotice(null);
  };

  const openEditService = (f: ManagedServiceFaqRecord) => {
    setEditingId(f.id);
    setForm({
      category: 'privacy',
      questionEn: f.question.en,
      questionHi: f.question.hi,
      answerEn: f.answer.en,
      answerHi: f.answer.hi,
      sort_order: f.sort_order,
      is_active: f.is_active,
    });
    setEditorOpen(true);
  };

  const openEditCategorized = (f: ManagedCategorizedFaqRecord) => {
    setEditingId(f.id);
    setForm({
      category: f.category,
      questionEn: f.question.en,
      questionHi: f.question.hi,
      answerEn: f.answer.en,
      answerHi: f.answer.hi,
      sort_order: f.sort_order,
      is_active: f.is_active,
    });
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const basePayload = {
        question: { en: form.questionEn.trim(), hi: form.questionHi.trim() },
        answer: { en: form.answerEn.trim(), hi: form.answerHi.trim() },
        sort_order: Number(form.sort_order) || 0,
        is_active: form.is_active,
      };
      if (group === 'service') {
        if (editingId) {
          await updateAdminServiceFaq(editingId, basePayload);
        } else {
          await createAdminServiceFaq(basePayload);
        }
      } else {
        const catPayload = { ...basePayload, category: form.category };
        if (editingId) {
          await updateAdminCategorizedFaq(editingId, catPayload);
        } else {
          await createAdminCategorizedFaq(catPayload);
        }
      }
      setEditorOpen(false);
      setEditingId(null);
      await load();
      await refreshFaqs();
      setNotice({ type: 'success', text: editingId ? 'FAQ updated.' : 'FAQ added.' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setNotice(null);
    try {
      if (group === 'service') await deleteAdminServiceFaq(id);
      else await deleteAdminCategorizedFaq(id);
      await load();
      await refreshFaqs();
      setNotice({ type: 'success', text: 'FAQ deleted.' });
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
            FAQs Manager (EN &amp; HI)
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6178]">
            Edit questions shown on the general FAQ accordion and the Privacy &amp; Help Center page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-[#1B6B46] text-[#FCF7ED] text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add FAQ</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setGroup('service');
            setEditorOpen(false);
          }}
          className={`h-9 px-4 rounded-full text-xs font-semibold border cursor-pointer ${
            group === 'service' ? 'bg-[#241937] text-[#FCF7ED] border-[#241937]' : 'bg-[#FFFDF9] border-[#8F7448]'
          }`}
        >
          General FAQs ({serviceFaqs.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setGroup('categorized');
            setEditorOpen(false);
          }}
          className={`h-9 px-4 rounded-full text-xs font-semibold border cursor-pointer ${
            group === 'categorized' ? 'bg-[#241937] text-[#FCF7ED] border-[#241937]' : 'bg-[#FFFDF9] border-[#8F7448]'
          }`}
        >
          Privacy &amp; Help Center ({categorizedFaqs.length})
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
        <form onSubmit={handleSave} className="rounded-2xl border border-[#C89535]/50 bg-[#FFFDF9] p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between pb-2 border-b border-[#C89535]/20">
            <h3 className="font-editorial text-xl font-semibold text-[#241937]">
              {editingId ? 'Edit FAQ' : 'Add FAQ'}
            </h3>
            <button type="button" onClick={() => setEditorOpen(false)} className="p-1.5 rounded-full border border-[#8F7448] cursor-pointer" aria-label="Close">
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          {group === 'categorized' && (
            <select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as CategorizedFaqItem['category'] }))}
              className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm"
            >
              <option value="privacy">Privacy &amp; Safety</option>
              <option value="love">Love &amp; Marriage</option>
              <option value="global">India &amp; Abroad</option>
              <option value="remedies">Remedies &amp; Process</option>
            </select>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input required placeholder="Question (EN) *" value={form.questionEn} onChange={(e) => setForm((p) => ({ ...p, questionEn: e.target.value }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
            <input required placeholder="Question (HI) *" value={form.questionHi} onChange={(e) => setForm((p) => ({ ...p, questionHi: e.target.value }))} className="h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea required rows={3} placeholder="Answer (EN) *" value={form.answerEn} onChange={(e) => setForm((p) => ({ ...p, answerEn: e.target.value }))} className="rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm" />
            <textarea required rows={3} placeholder="Answer (HI) *" value={form.answerHi} onChange={(e) => setForm((p) => ({ ...p, answerHi: e.target.value }))} className="rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm font-hindi" />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            <label className="flex items-center gap-2">
              <span>Order:</span>
              <input type="number" min={0} max={9999} value={form.sort_order} onChange={(e) => setForm((p) => ({ ...p, sort_order: Number(e.target.value || 0) }))} className="w-20 h-9 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-2" />
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))} className="accent-[#1B6B46]" />
              <span>Visible on website</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 h-10 px-5 rounded-full bg-[#1B6B46] text-[#FCF7ED] text-xs font-semibold cursor-pointer">
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
              <span>{editingId ? 'Save FAQ' : 'Create FAQ'}</span>
            </button>
            <button type="button" onClick={() => setEditorOpen(false)} className="h-10 px-5 rounded-full border border-[#8F7448] text-xs font-medium cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#C89535]/30 bg-[#FFFDF9] p-8 text-center text-sm text-[#7B5613]">
          Loading FAQs…
        </div>
      ) : (
        <div className="space-y-3">
          {group === 'service'
            ? serviceFaqs.map((f) => (
                <div key={f.id} className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#7B5613]">#{f.sort_order}</span>
                      <p className="font-semibold text-sm text-[#241937]">{f.question.en}</p>
                      {!f.is_active && (
                        <span className="rounded-full bg-[#F5ECEA] px-2 py-0.5 text-[10px] font-semibold text-[#7A3E36]">Hidden</span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E6178] font-hindi">{f.question.hi}</p>
                    <p className="text-xs text-[#433A4B]">{f.answer.en}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button type="button" onClick={() => openEditService(f)} className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#8F7448] text-xs font-semibold cursor-pointer">
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(f.id)} className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#9E4B0F]/35 text-[#7A3E36] text-xs font-semibold cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            : categorizedFaqs.map((f) => (
                <div key={f.id} className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#F5ECDA] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#7B5613]">{f.category}</span>
                      <p className="font-semibold text-sm text-[#241937]">{f.question.en}</p>
                      {!f.is_active && (
                        <span className="rounded-full bg-[#F5ECEA] px-2 py-0.5 text-[10px] font-semibold text-[#7A3E36]">Hidden</span>
                      )}
                    </div>
                    <p className="text-xs text-[#6E6178] font-hindi">{f.question.hi}</p>
                    <p className="text-xs text-[#433A4B]">{f.answer.en}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button type="button" onClick={() => openEditCategorized(f)} className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#8F7448] text-xs font-semibold cursor-pointer">
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(f.id)} className="inline-flex items-center gap-1 h-8 px-3 rounded-full border border-[#9E4B0F]/35 text-[#7A3E36] text-xs font-semibold cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
        </div>
      )}
    </div>
  );
}
