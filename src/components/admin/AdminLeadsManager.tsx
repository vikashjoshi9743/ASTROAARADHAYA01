import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Inbox,
  Loader2,
  MessageCircle,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { LeadInquiryRecord, LeadStatus } from '@/src/data/siteContentDefaults';
import { deleteAdminLead, fetchAdminLeads, patchAdminLead } from '@/src/lib/siteContentApi';

const STATUS_OPTIONS: Array<{ id: LeadStatus; label: string; className: string }> = [
  { id: 'new', label: 'New', className: 'bg-[#FBF2DF] text-[#7B5613] border-[#8F7448]' },
  {
    id: 'contacted',
    label: 'Contacted',
    className: 'bg-[#EFEAF5] text-[#4A3B63] border-[#5A4B75]/35',
  },
  {
    id: 'booked',
    label: 'Booked',
    className: 'bg-[#E6F4EC] text-[#1B6B46] border-[#1B6B46]/35',
  },
  {
    id: 'closed',
    label: 'Closed',
    className: 'bg-[#F5ECEA] text-[#7A3E36] border-[#9E4B0F]/35',
  },
];

const SOURCE_LABELS: Record<LeadInquiryRecord['source'], string> = {
  booking: 'Booking Form',
  contact: 'Contact Form',
  intro_modal: 'Intro Popup',
};

function getSafeWhatsAppHref(contact: string, name: string): string | null {
  const digits = contact.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) return null;
  const msg = encodeURIComponent(
    `Namaste ${name}, thank you for contacting Astro Aaradhya. Let us arrange your private consultation.`
  );
  return `https://wa.me/${digits}?text=${msg}`;
}

export function AdminLeadsManager({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [leads, setLeads] = useState<LeadInquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setLeads(await fetchAdminLeads());
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') {
        onUnauthorized();
      } else {
        setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Failed to load leads.' });
      }
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    const out = { all: leads.length, new: 0, contacted: 0, booked: 0, closed: 0 };
    for (const l of leads) out[l.status] += 1;
    return out;
  }, [leads]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== 'all' && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.contact.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.refId.toLowerCase().includes(q) ||
        l.serviceLabel.toLowerCase().includes(q) ||
        l.message.toLowerCase().includes(q)
      );
    });
  }, [leads, statusFilter, searchQuery]);

  const handleStatusChange = async (lead: LeadInquiryRecord, nextStatus: LeadStatus) => {
    setBusyId(lead.id);
    setNotice(null);
    try {
      const updated = await patchAdminLead(lead.id, { status: nextStatus });
      setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setNotice({ type: 'success', text: `Marked ${lead.name} as ${nextStatus}.` });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Update failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNotes = async (leadId: string) => {
    setBusyId(leadId);
    setNotice(null);
    try {
      const updated = await patchAdminLead(leadId, { notes: notesDraft });
      setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setEditingNotesId(null);
      setNotice({ type: 'success', text: 'Notes saved.' });
    } catch (err) {
      if (err instanceof Error && err.message === 'UNAUTHORIZED') onUnauthorized();
      else setNotice({ type: 'error', text: err instanceof Error ? err.message : 'Could not save notes.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (lead: LeadInquiryRecord) => {
    setBusyId(lead.id);
    setNotice(null);
    try {
      await deleteAdminLead(lead.id);
      setLeads((prev) => prev.filter((item) => item.id !== lead.id));
      setNotice({ type: 'success', text: `Deleted inquiry from ${lead.name}.` });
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
            Booking Leads &amp; Inquiries Inbox
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6178]">
            Every Booking Form, Contact Form, and First Intro Popup inquiry is saved automatically in local storage.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-full border border-[#8F7448] bg-[#FFFDF9] text-xs font-semibold hover:border-[#241937] cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Refresh Inbox</span>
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

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['all', 'new', 'contacted', 'booked', 'closed'] as const).map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer capitalize ${
                  active
                    ? 'bg-[#241937] text-[#FCF7ED] border-[#241937]'
                    : 'bg-[#FFFDF9] text-[#241937] border-[#8F7448] hover:border-[#241937]'
                }`}
              >
                {st} ({counts[st]})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-4 h-4 text-[#7B5613] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, phone, city…"
            className="w-full h-9 rounded-full border border-[#8F7448] bg-[#FFFDF9] pl-9 pr-3 text-xs focus:border-[#241937] focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#C89535]/30 bg-[#FFFDF9] p-10 text-center text-sm text-[#7B5613] inline-flex w-full items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>Loading inquiries…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#8F7448] bg-[#FFFDF9] p-10 text-center space-y-2">
          <Inbox className="w-8 h-8 text-[#C89535] mx-auto" aria-hidden="true" />
          <p className="font-editorial text-lg font-semibold text-[#241937]">No inquiries yet</p>
          <p className="text-xs text-[#6E6178]">
            Submit the Booking, Contact, or Intro Popup form on the public website to see leads here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => {
            const waHref = getSafeWhatsAppHref(lead.contact, lead.name);
            const badge = STATUS_OPTIONS.find((s) => s.id === lead.status) ?? STATUS_OPTIONS[0];
            const isEditingNotes = editingNotesId === lead.id;

            return (
              <article
                key={lead.id}
                className="rounded-2xl border border-[#C89535]/35 bg-[#FFFDF9] p-5 space-y-3 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-editorial text-lg font-semibold text-[#241937]">
                        {lead.name}
                      </h3>
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}>
                        {badge.label}
                      </span>
                      <span className="rounded-full bg-[#F5ECDA] px-2.5 py-0.5 text-[10px] font-semibold text-[#7B5613]">
                        {SOURCE_LABELS[lead.source]}
                      </span>
                      <span className="text-[11px] text-[#6E6178] tabular-nums">
                        {lead.refId}
                      </span>
                    </div>
                    <p className="text-xs text-[#433A4B] font-medium">
                      {lead.contact}
                      {lead.city ? ` · ${lead.city}` : ''}
                      {' · '}
                      {new Date(lead.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label={`Status for ${lead.name}`}
                      value={lead.status}
                      disabled={busyId === lead.id}
                      onChange={(e) => handleStatusChange(lead, e.target.value as LeadStatus)}
                      className="h-9 rounded-lg border border-[#8F7448] bg-[#FCF7ED] px-2.5 text-xs font-semibold text-[#241937] focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {waHref && (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-[#1B6B46] text-[#FCF7ED] hover:bg-[#155739] text-xs font-semibold"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    )}

                    <button
                      type="button"
                      disabled={busyId === lead.id}
                      onClick={() => handleDelete(lead)}
                      aria-label={`Delete ${lead.name}`}
                      className="h-9 px-2.5 rounded-lg border border-[#9E4B0F]/35 text-[#7A3E36] hover:bg-[#F5ECEA] cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs text-[#433A4B] bg-[#FCF7ED] rounded-xl p-3 border border-[#C89535]/20">
                  {lead.serviceLabel && (
                    <p><span className="font-semibold text-[#7B5613]">Service:</span> {lead.serviceLabel}</p>
                  )}
                  {lead.modeLabel && (
                    <p><span className="font-semibold text-[#7B5613]">Mode:</span> {lead.modeLabel}</p>
                  )}
                  {lead.preferredDate && (
                    <p><span className="font-semibold text-[#7B5613]">Date:</span> {lead.preferredDate}</p>
                  )}
                  {lead.birthDetails && (
                    <p className="sm:col-span-2 lg:col-span-3">
                      <span className="font-semibold text-[#7B5613]">Birth Details:</span> {lead.birthDetails}
                    </p>
                  )}
                  {lead.message && (
                    <p className="sm:col-span-2 lg:col-span-3">
                      <span className="font-semibold text-[#7B5613]">Message:</span> {lead.message}
                    </p>
                  )}
                </div>

                {/* Internal Admin Notes */}
                <div className="pt-1">
                  {isEditingNotes ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add private follow-up notes…"
                        className="w-full rounded-lg border border-[#8F7448] bg-[#FCF7ED] p-2.5 text-xs focus:border-[#241937] focus:outline-none"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busyId === lead.id}
                          onClick={() => handleSaveNotes(lead.id)}
                          className="h-8 px-3.5 rounded-full bg-[#241937] text-[#FCF7ED] text-xs font-semibold cursor-pointer disabled:opacity-60"
                        >
                          Save Note
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingNotesId(null)}
                          className="h-8 px-3.5 rounded-full border border-[#8F7448] text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <p className="text-[#6E6178]">
                        {lead.notes ? (
                          <>
                            <span className="font-semibold text-[#241937]">Note:</span> {lead.notes}
                          </>
                        ) : (
                          'No internal note added.'
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNotesId(lead.id);
                          setNotesDraft(lead.notes);
                        }}
                        className="font-semibold text-[#7B5613] hover:text-[#241937] underline cursor-pointer"
                      >
                        {lead.notes ? 'Edit Note' : 'Add Note'}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
