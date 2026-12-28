import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Plus, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { useSiteContent } from '@/src/contexts/SiteContentContext';
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettingsConfig,
} from '@/src/data/siteContentDefaults';
import { fetchPublicSiteSettings, updateAdminSiteSettings } from '@/src/lib/siteContentApi';

export function AdminSiteSettingsManager({ onUnauthorized }: { onUnauthorized: () => void }) {
  const { settings: ctxSettings, refreshSettings } = useSiteContent();
  const [form, setForm] = useState<SiteSettingsConfig>(ctxSettings);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublicSiteSettings()
      .then((fresh) => {
        if (active) setForm(fresh);
      })
      .catch(() => {
        // Keep context snapshot
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const { version: _v, updated_at: _u, ...payload } = form;
      const saved = await updateAdminSiteSettings(payload);
      setForm(saved);
      await refreshSettings();
      setNotice({ type: 'success', text: 'Site settings saved and applied across the website.' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleLoadDefaults = () => {
    setForm((prev) => ({
      ...DEFAULT_SITE_SETTINGS,
      version: prev.version,
      updated_at: prev.updated_at,
    }));
    setNotice({
      type: 'success',
      text: 'Default values loaded into the form. Click "Save Settings" to apply them.',
    });
  };

  const handleAddStat = () => {
    if (form.impactStats.length >= 8) return;
    setForm((p) => ({
      ...p,
      impactStats: [
        ...p.impactStats,
        {
          id: `stat-${Date.now()}`,
          value: '100+',
          label: { en: 'New Stat', hi: 'नया आँकड़ा' },
          sublabel: { en: '', hi: '' },
        },
      ],
    }));
  };

  const handleRemoveStat = (idx: number) => {
    if (form.impactStats.length <= 1) return;
    setForm((p) => ({
      ...p,
      impactStats: p.impactStats.filter((_, i) => i !== idx),
    }));
  };

  const handleAddMilestone = () => {
    if (form.founderTimeline.length >= 10) return;
    setForm((p) => ({
      ...p,
      founderTimeline: [
        ...p.founderTimeline,
        {
          year: String(new Date().getFullYear()),
          title: { en: 'New Milestone', hi: 'नया पड़ाव' },
          subtitle: { en: '', hi: '' },
          description: { en: 'Describe this milestone.', hi: 'इस पड़ाव का संक्षिप्त विवरण लिखें।' },
        },
      ],
    }));
  };

  const handleRemoveMilestone = (idx: number) => {
    if (form.founderTimeline.length <= 1) return;
    setForm((p) => ({
      ...p,
      founderTimeline: p.founderTimeline.filter((_, i) => i !== idx),
    }));
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#241937]">
            Site &amp; Contact Settings
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6178]">
            Update WhatsApp number, email, consultation timings, popup copy, impact stats, About timeline, and social links in one place.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLoadDefaults}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-full border border-[#8F7448] bg-[#FFFDF9] text-[#241937] hover:bg-[#F5ECDA] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Load Defaults</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Save className="w-4 h-4" aria-hidden="true" />}
            <span>Save Settings</span>
          </button>
        </div>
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

      {/* Contact Details */}
      <section className="rounded-2xl border border-[#C89535]/40 bg-[#FFFDF9] p-5 space-y-4">
        <h3 className="font-editorial text-lg font-semibold text-[#241937]">
          Contact &amp; Consultation Hours
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="ss-phone" className="block text-xs font-semibold text-[#7B5613] mb-1">Display Phone *</label>
            <input id="ss-phone" required value={form.whatsappDisplayPhone} onChange={(e) => setForm((p) => ({ ...p, whatsappDisplayPhone: e.target.value }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-wa" className="block text-xs font-semibold text-[#7B5613] mb-1">WhatsApp Raw Digits *</label>
            <input id="ss-wa" required value={form.whatsappRawNumber} onChange={(e) => setForm((p) => ({ ...p, whatsappRawNumber: e.target.value.replace(/\D/g, '') }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-email" className="block text-xs font-semibold text-[#7B5613] mb-1">Contact Email *</label>
            <input id="ss-email" required type="email" value={form.contactEmail} onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="ss-region-en" className="block text-xs font-semibold text-[#7B5613] mb-1">Service Region (EN) *</label>
            <input id="ss-region-en" required value={form.serviceRegion.en} onChange={(e) => setForm((p) => ({ ...p, serviceRegion: { ...p.serviceRegion, en: e.target.value } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-region-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">Service Region (HI) *</label>
            <input id="ss-region-hi" required value={form.serviceRegion.hi} onChange={(e) => setForm((p) => ({ ...p, serviceRegion: { ...p.serviceRegion, hi: e.target.value } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi" />
          </div>
          <div>
            <label htmlFor="ss-hours-en" className="block text-xs font-semibold text-[#7B5613] mb-1">Consultation Hours (EN) *</label>
            <input id="ss-hours-en" required value={form.consultationHours.en} onChange={(e) => setForm((p) => ({ ...p, consultationHours: { ...p.consultationHours, en: e.target.value } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-hours-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">Consultation Hours (HI) *</label>
            <input id="ss-hours-hi" required value={form.consultationHours.hi} onChange={(e) => setForm((p) => ({ ...p, consultationHours: { ...p.consultationHours, hi: e.target.value } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          <div>
            <label htmlFor="ss-cutoff-hr" className="block text-xs font-semibold text-[#7B5613] mb-1">Cutoff Hour (IST 0–23)</label>
            <input id="ss-cutoff-hr" type="number" min={0} max={23} value={form.cutoffHourIst} onChange={(e) => setForm((p) => ({ ...p, cutoffHourIst: Number(e.target.value) }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-cutoff-min" className="block text-xs font-semibold text-[#7B5613] mb-1">Cutoff Minute (0–59)</label>
            <input id="ss-cutoff-min" type="number" min={0} max={59} value={form.cutoffMinuteIst} onChange={(e) => setForm((p) => ({ ...p, cutoffMinuteIst: Number(e.target.value) }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
        </div>
      </section>

      {/* Default Intro Popup Copy */}
      <section className="rounded-2xl border border-[#C89535]/40 bg-[#FFFDF9] p-5 space-y-3">
        <h3 className="font-editorial text-lg font-semibold text-[#241937]">
          Default First Intro Popup (When No Festival Offer Is Active)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label htmlFor="ss-popup-badge-en" className="block text-xs font-semibold text-[#7B5613] mb-1">Badge (EN) *</label>
            <input id="ss-popup-badge-en" required value={form.introModal.badge.en} onChange={(e) => setForm((p) => ({ ...p, introModal: { ...p.introModal, badge: { ...p.introModal.badge, en: e.target.value } } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-popup-badge-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">Badge (HI) *</label>
            <input id="ss-popup-badge-hi" required value={form.introModal.badge.hi} onChange={(e) => setForm((p) => ({ ...p, introModal: { ...p.introModal, badge: { ...p.introModal.badge, hi: e.target.value } } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi" />
          </div>
          <div>
            <label htmlFor="ss-popup-title-en" className="block text-xs font-semibold text-[#7B5613] mb-1">Title (EN) *</label>
            <input id="ss-popup-title-en" required value={form.introModal.title.en} onChange={(e) => setForm((p) => ({ ...p, introModal: { ...p.introModal, title: { ...p.introModal.title, en: e.target.value } } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-popup-title-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">Title (HI) *</label>
            <input id="ss-popup-title-hi" required value={form.introModal.title.hi} onChange={(e) => setForm((p) => ({ ...p, introModal: { ...p.introModal, title: { ...p.introModal.title, hi: e.target.value } } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi" />
          </div>
          <div>
            <label htmlFor="ss-popup-sub-en" className="block text-xs font-semibold text-[#7B5613] mb-1">Subtitle (EN) *</label>
            <textarea id="ss-popup-sub-en" rows={2} required value={form.introModal.subtitle.en} onChange={(e) => setForm((p) => ({ ...p, introModal: { ...p.introModal, subtitle: { ...p.introModal.subtitle, en: e.target.value } } }))} className="w-full rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-popup-sub-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">Subtitle (HI) *</label>
            <textarea id="ss-popup-sub-hi" rows={2} required value={form.introModal.subtitle.hi} onChange={(e) => setForm((p) => ({ ...p, introModal: { ...p.introModal, subtitle: { ...p.introModal.subtitle, hi: e.target.value } } }))} className="w-full rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-3 text-sm font-hindi" />
          </div>
          <div>
            <label htmlFor="ss-popup-cta-en" className="block text-xs font-semibold text-[#7B5613] mb-1">Button Label (EN) *</label>
            <input id="ss-popup-cta-en" required value={form.introModal.ctaLabel.en} onChange={(e) => setForm((p) => ({ ...p, introModal: { ...p.introModal, ctaLabel: { ...p.introModal.ctaLabel, en: e.target.value } } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm" />
          </div>
          <div>
            <label htmlFor="ss-popup-cta-hi" className="block text-xs font-semibold text-[#7B5613] mb-1">Button Label (HI) *</label>
            <input id="ss-popup-cta-hi" required value={form.introModal.ctaLabel.hi} onChange={(e) => setForm((p) => ({ ...p, introModal: { ...p.introModal, ctaLabel: { ...p.introModal.ctaLabel, hi: e.target.value } } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-sm font-hindi" />
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="rounded-2xl border border-[#C89535]/40 bg-[#FFFDF9] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-editorial text-lg font-semibold text-[#241937]">
            Trust / Impact Stats ({form.impactStats.length}/8)
          </h3>
          <button
            type="button"
            disabled={form.impactStats.length >= 8}
            onClick={handleAddStat}
            className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full border border-[#8F7448] bg-[#FCF7ED] text-[#241937] hover:bg-[#F5ECDA] text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Stat</span>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {form.impactStats.map((stat, idx) => (
            <div key={stat.id} className="rounded-xl border border-[#C89535]/25 bg-[#FCF7ED] p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input required value={stat.value} onChange={(e) => setForm((p) => ({ ...p, impactStats: p.impactStats.map((s, i) => (i === idx ? { ...s, value: e.target.value } : s)) }))} className="flex-1 h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-3 text-sm font-semibold" placeholder="Value e.g. 12+" />
                <button
                  type="button"
                  disabled={form.impactStats.length <= 1}
                  onClick={() => handleRemoveStat(idx)}
                  aria-label="Remove stat"
                  className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-[#9E4B0F]/30 text-[#9E3524] hover:bg-[#F5ECEA] cursor-pointer disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input required value={stat.label.en} onChange={(e) => setForm((p) => ({ ...p, impactStats: p.impactStats.map((s, i) => (i === idx ? { ...s, label: { ...s.label, en: e.target.value } } : s)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-2.5 text-xs" placeholder="Label EN" />
                <input required value={stat.label.hi} onChange={(e) => setForm((p) => ({ ...p, impactStats: p.impactStats.map((s, i) => (i === idx ? { ...s, label: { ...s.label, hi: e.target.value } } : s)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-2.5 text-xs font-hindi" placeholder="Label HI" />
                <input value={stat.sublabel.en} onChange={(e) => setForm((p) => ({ ...p, impactStats: p.impactStats.map((s, i) => (i === idx ? { ...s, sublabel: { ...s.sublabel, en: e.target.value } } : s)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-2.5 text-xs" placeholder="Sublabel EN" />
                <input value={stat.sublabel.hi} onChange={(e) => setForm((p) => ({ ...p, impactStats: p.impactStats.map((s, i) => (i === idx ? { ...s, sublabel: { ...s.sublabel, hi: e.target.value } } : s)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-2.5 text-xs font-hindi" placeholder="Sublabel HI" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Founder Timeline (About Page) */}
      <section className="rounded-2xl border border-[#C89535]/40 bg-[#FFFDF9] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-editorial text-lg font-semibold text-[#241937]">
              Founder Journey Timeline ({form.founderTimeline.length}/10)
            </h3>
            <p className="text-xs text-[#6E6178]">Shown on the About page.</p>
          </div>
          <button
            type="button"
            disabled={form.founderTimeline.length >= 10}
            onClick={handleAddMilestone}
            className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-full border border-[#8F7448] bg-[#FCF7ED] text-[#241937] hover:bg-[#F5ECDA] text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Milestone</span>
          </button>
        </div>
        <div className="space-y-3">
          {form.founderTimeline.map((item, idx) => (
            <div key={`milestone-${idx}`} className="rounded-xl border border-[#C89535]/25 bg-[#FCF7ED] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <input
                  required
                  value={item.year}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      founderTimeline: p.founderTimeline.map((m, i) =>
                        i === idx ? { ...m, year: e.target.value } : m
                      ),
                    }))
                  }
                  className="w-28 h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-3 text-xs font-bold text-[#4B2E8A]"
                  placeholder="Year"
                />
                <button
                  type="button"
                  disabled={form.founderTimeline.length <= 1}
                  onClick={() => handleRemoveMilestone(idx)}
                  aria-label="Remove milestone"
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#9E4B0F]/30 text-[#9E3524] hover:bg-[#F5ECEA] text-xs font-medium cursor-pointer disabled:opacity-40"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <input required value={item.title.en} onChange={(e) => setForm((p) => ({ ...p, founderTimeline: p.founderTimeline.map((m, i) => (i === idx ? { ...m, title: { ...m.title, en: e.target.value } } : m)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-2.5 text-xs" placeholder="Title (EN) *" />
                <input required value={item.title.hi} onChange={(e) => setForm((p) => ({ ...p, founderTimeline: p.founderTimeline.map((m, i) => (i === idx ? { ...m, title: { ...m.title, hi: e.target.value } } : m)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-2.5 text-xs font-hindi" placeholder="Title (HI) *" />
                <input value={item.subtitle.en} onChange={(e) => setForm((p) => ({ ...p, founderTimeline: p.founderTimeline.map((m, i) => (i === idx ? { ...m, subtitle: { ...m.subtitle, en: e.target.value } } : m)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-2.5 text-xs" placeholder="Subtitle (EN)" />
                <input value={item.subtitle.hi} onChange={(e) => setForm((p) => ({ ...p, founderTimeline: p.founderTimeline.map((m, i) => (i === idx ? { ...m, subtitle: { ...m.subtitle, hi: e.target.value } } : m)) }))} className="h-9 rounded-lg border border-[#8F7448] bg-[#FFFDF9] px-2.5 text-xs font-hindi" placeholder="Subtitle (HI)" />
                <textarea rows={2} required value={item.description.en} onChange={(e) => setForm((p) => ({ ...p, founderTimeline: p.founderTimeline.map((m, i) => (i === idx ? { ...m, description: { ...m.description, en: e.target.value } } : m)) }))} className="rounded-lg border border-[#8F7448] bg-[#FFFDF9] p-2.5 text-xs" placeholder="Description (EN) *" />
                <textarea rows={2} required value={item.description.hi} onChange={(e) => setForm((p) => ({ ...p, founderTimeline: p.founderTimeline.map((m, i) => (i === idx ? { ...m, description: { ...m.description, hi: e.target.value } } : m)) }))} className="rounded-lg border border-[#8F7448] bg-[#FFFDF9] p-2.5 text-xs font-hindi" placeholder="Description (HI) *" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Social Links */}
      <section className="rounded-2xl border border-[#C89535]/40 bg-[#FFFDF9] p-5 space-y-3">
        <h3 className="font-editorial text-lg font-semibold text-[#241937]">Social Profile Links (Optional HTTPS)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label htmlFor="ss-ig" className="block text-xs font-semibold text-[#7B5613] mb-1">Instagram URL</label>
            <input id="ss-ig" type="url" placeholder="https://instagram.com/..." value={form.socialLinks.instagram} onChange={(e) => setForm((p) => ({ ...p, socialLinks: { ...p.socialLinks, instagram: e.target.value } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs" />
          </div>
          <div>
            <label htmlFor="ss-yt" className="block text-xs font-semibold text-[#7B5613] mb-1">YouTube URL</label>
            <input id="ss-yt" type="url" placeholder="https://youtube.com/..." value={form.socialLinks.youtube} onChange={(e) => setForm((p) => ({ ...p, socialLinks: { ...p.socialLinks, youtube: e.target.value } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs" />
          </div>
          <div>
            <label htmlFor="ss-fb" className="block text-xs font-semibold text-[#7B5613] mb-1">Facebook URL</label>
            <input id="ss-fb" type="url" placeholder="https://facebook.com/..." value={form.socialLinks.facebook} onChange={(e) => setForm((p) => ({ ...p, socialLinks: { ...p.socialLinks, facebook: e.target.value } }))} className="w-full h-10 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-3 text-xs" />
          </div>
        </div>
      </section>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 min-h-[44px] px-6 rounded-full bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Save className="w-4 h-4" aria-hidden="true" />}
          <span>Save Settings</span>
        </button>
      </div>
    </form>
  );
}
