import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Copy, Plus, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { PartnerTaskChannel, PartnerTaskStatus } from '../types/crm';
import { formatKesFull, formatKesMillions } from '../utils/formatters';

const CHANNELS: PartnerTaskChannel[] = [
  'Social Campaign',
  'Field Referral',
  'Event Outreach',
  'Content Share',
];

export const PartnersPage: React.FC = () => {
  const {
    partners,
    partnerTasks,
    clients,
    prospects,
    staff,
    addPartner,
    togglePartnerStatus,
    addPartnerTask,
    updatePartnerTaskStatus,
    showToast,
  } = useCrm();

  const [partnerModalOpen, setPartnerModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Add partner form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+254 712 000 000');
  const [promoCode, setPromoCode] = useState('');
  const [commissionRatePct, setCommissionRatePct] = useState('10');
  const [managedByStaffId, setManagedByStaffId] = useState(
    () => staff.find((s) => s.id === 'staff-monica')?.id ?? staff[0]?.id ?? ''
  );

  // Assign task form
  const [taskPartnerId, setTaskPartnerId] = useState(partners[0]?.id ?? '');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskChannel, setTaskChannel] = useState<PartnerTaskChannel>('Social Campaign');
  const [taskDueDate, setTaskDueDate] = useState(() =>
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [taskNotes, setTaskNotes] = useState('');

  const partnerMetrics = useMemo(() => {
    return partners.map((partner) => {
      const code = partner.promoCode.toUpperCase();
      const matchedClients = clients.filter(
        (c) => (c.promoCode ?? '').toUpperCase() === code
      );
      const payingClients = matchedClients.filter((c) => c.status === 'Paying');
      const onboardingClients = matchedClients.filter((c) => c.status !== 'Paying');
      const matchedLeads = prospects.filter(
        (p) => (p.promoCode ?? '').toUpperCase() === code
      );
      const settledRevenue = payingClients.reduce((sum, c) => sum + c.monthlyValue, 0);
      const commissionEarned = Math.round((settledRevenue * partner.commissionRatePct) / 100);
      const openTasks = partnerTasks.filter(
        (t) => t.partnerId === partner.id && t.status !== 'Completed'
      ).length;

      return {
        partner,
        payingCount: payingClients.length,
        pendingCount: onboardingClients.length + matchedLeads.length,
        settledRevenue,
        commissionEarned,
        openTasks,
      };
    });
  }, [partners, clients, prospects, partnerTasks]);

  const activePartnerCount = partners.filter((p) => p.status === 'Active').length;
  const totalPromoPaying = partnerMetrics.reduce((sum, m) => sum + m.payingCount, 0);
  const totalPromoPending = partnerMetrics.reduce((sum, m) => sum + m.pendingCount, 0);
  const totalPromoRevenue = partnerMetrics.reduce((sum, m) => sum + m.settledRevenue, 0);
  const openTasksTotal = partnerTasks.filter((t) => t.status !== 'Completed').length;

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      showToast(`Copied promo code ${code}.`);
      window.setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      showToast(`Promo code: ${code}`);
    }
  };

  const handleCreatePartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !promoCode.trim()) return;
    addPartner({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      promoCode: promoCode.trim(),
      commissionRatePct: Math.min(Math.max(Number(commissionRatePct) || 10, 1), 30),
      managedByStaffId,
    });
    setName('');
    setEmail('');
    setPromoCode('');
    setPartnerModalOpen(false);
  };

  const openTaskModalFor = (partnerId?: string) => {
    const targetId = partnerId ?? partners[0]?.id ?? '';
    if (!targetId) {
      showToast('Add an external partner first before assigning a task.');
      setPartnerModalOpen(true);
      return;
    }
    setTaskPartnerId(targetId);
    setTaskModalOpen(true);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskPartnerId || !taskTitle.trim()) return;
    addPartnerTask({
      partnerId: taskPartnerId,
      title: taskTitle.trim(),
      channel: taskChannel,
      dueDate: taskDueDate,
      notes: taskNotes.trim(),
    });
    setTaskTitle('');
    setTaskNotes('');
    setTaskModalOpen(false);
  };

  return (
    <>
      {/* Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-variant">
          Coordinate external non-employee ambassadors, assign outreach tasks, and track client signups by promo code.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => openTaskModalFor()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Assign Task</span>
          </button>
          <button
            type="button"
            onClick={() => setPartnerModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Partner</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Active Promo Partners</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {activePartnerCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Non-employee ambassadors &amp; affiliates
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Paying Clients via Promo</span>
          <p className="font-headline text-display-lg text-success tabular-nums mt-2">
            {totalPromoPaying}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {totalPromoPending} onboarding / in pipeline
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Promo Revenue Settled</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {formatKesMillions(totalPromoRevenue)}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {formatKesFull(totalPromoRevenue)} attributed
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Open Partner Tasks</span>
          <p className="font-headline text-display-lg text-safesync-red tabular-nums mt-2">
            {openTasksTotal}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {partnerTasks.length - openTasksTotal} completed campaigns
          </p>
        </article>
      </section>

      {/* Partners Directory Table */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant">
          <h2 className="font-headline text-title-lg text-on-surface">
            External Partners &amp; Promo Codes
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Clients or leads tagged with a promo code automatically credit the partner below
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Partner</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Promo Code</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Coordinator</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Paying / Leads
                </th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Commission
                </th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Status</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {partnerMetrics.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center">
                    <p className="font-body text-body-md text-on-surface-variant">
                      No external partners or promo codes registered yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPartnerModalOpen(true)}
                      className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add First Partner</span>
                    </button>
                  </td>
                </tr>
              ) : (
                partnerMetrics.map(({ partner, payingCount, pendingCount, commissionEarned }) => {
                  const manager = staff.find((s) => s.id === partner.managedByStaffId);
                  return (
                    <tr key={partner.id} className="hover:bg-surface-subtle">
                      <td className="px-4 py-4">
                        <p className="font-body text-body-md font-medium text-on-surface">
                          {partner.name}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {partner.phone} &bull; {partner.email}
                        </p>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleCopyCode(partner.promoCode)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-outline-variant bg-surface-subtle font-mono text-mono-md text-safesync-navy hover:bg-surface-container transition-colors"
                          title="Copy promo code"
                        >
                          <span>{partner.promoCode}</span>
                          {copiedCode === partner.promoCode ? (
                            <ClipboardCheck className="w-3.5 h-3.5 text-success" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-on-surface-variant" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-4 font-body text-body-md text-on-surface whitespace-nowrap">
                        {manager?.name ?? 'Operations'}
                      </td>
                      <td className="px-4 py-4 font-mono text-mono-md text-right tabular-nums whitespace-nowrap">
                        <span className="text-success font-semibold">{payingCount}</span>
                        <span className="text-on-surface-variant"> / {pendingCount} pending</span>
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <p className="font-mono text-mono-md text-on-surface tabular-nums">
                          {formatKesFull(commissionEarned)}
                        </p>
                        <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
                          {partner.commissionRatePct}% rate
                        </p>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            togglePartnerStatus(
                              partner.id,
                              partner.status === 'Active' ? 'Inactive' : 'Active'
                            )
                          }
                          className={`px-2.5 py-1 rounded-full font-label text-label-sm ${
                            partner.status === 'Active'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          {partner.status}
                        </button>
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openTaskModalFor(partner.id)}
                          className="px-3 py-1.5 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm"
                        >
                          Assign Task
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Partner Tasks Table */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant flex items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              Assigned Partner Tasks ({partnerTasks.length})
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Outreach campaigns and referral deliverables tracked by Operations &amp; Social Media
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Task</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Partner</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Channel</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Due Date</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {partnerTasks.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center font-body text-body-md text-on-surface-variant">
                    No partner tasks assigned yet.
                  </td>
                </tr>
              ) : (
                partnerTasks.map((task) => {
                  const partner = partners.find((p) => p.id === task.partnerId);
                  const assignedBy = staff.find((s) => s.id === task.assignedByStaffId);
                  return (
                    <tr key={task.id} className="hover:bg-surface-subtle">
                      <td className="px-4 py-3.5">
                        <p className="font-body text-body-md font-medium text-on-surface">
                          {task.title}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          Assigned by {assignedBy?.name ?? 'Manager'}
                          {task.notes ? ` • ${task.notes}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <p className="font-body text-body-md text-on-surface">{partner?.name ?? 'Partner'}</p>
                        <p className="font-mono text-label-sm text-on-surface-variant">
                          {partner?.promoCode}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-sm text-on-surface whitespace-nowrap">
                        {task.channel}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface-variant tabular-nums whitespace-nowrap">
                        {task.dueDate}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${task.title}`}
                          value={task.status}
                          onChange={(e) =>
                            updatePartnerTaskStatus(task.id, e.target.value as PartnerTaskStatus)
                          }
                          className="rounded border border-outline-variant bg-surface px-2.5 py-1.5 font-body text-body-sm text-on-surface"
                        >
                          <option value="Assigned">Assigned</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Partner Modal */}
      {partnerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-safesync-navy/50"
            onClick={() => setPartnerModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-surface border border-outline-variant rounded-md shadow-xl w-full max-w-md z-10 overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
              <h3 className="font-headline text-title-lg text-on-surface">Add Non-Employee Partner</h3>
              <button
                type="button"
                onClick={() => setPartnerModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePartner} className="p-6 space-y-4">
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setName(val);
                    if (!promoCode && val.trim().length >= 3) {
                      const first = val.trim().split(/\s+/)[0].toUpperCase().replace(/[^A-Z]/g, '');
                      if (first) setPromoCode(`SAFE-${first}15`);
                    }
                  }}
                  placeholder="e.g. Samuel Mutiso"
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="partner@safesync.co.ke"
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">Phone</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Unique Promo Code
                  </label>
                  <input
                    type="text"
                    required
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="SAFE-SAM15"
                    className="w-full rounded border border-outline-variant px-3 py-2 font-mono text-mono-md text-on-surface uppercase"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Commission (%)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={commissionRatePct}
                    onChange={(e) => setCommissionRatePct(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-mono text-mono-md text-on-surface"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Managed By (Staff Coordinator)
                </label>
                <select
                  value={managedByStaffId}
                  onChange={(e) => setManagedByStaffId(e.target.value)}
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                >
                  {staff
                    .filter((s) => s.status === 'Active')
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.roleTitle})
                      </option>
                    ))}
                </select>
              </div>
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setPartnerModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-safesync-navy text-on-primary font-label text-label-md hover:bg-primary-container"
                >
                  Create Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Task Modal */}
      {taskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-safesync-navy/50"
            onClick={() => setTaskModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-surface border border-outline-variant rounded-md shadow-xl w-full max-w-md z-10 overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
              <h3 className="font-headline text-title-lg text-on-surface">Assign Partner Task</h3>
              <button
                type="button"
                onClick={() => setTaskModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="p-6 space-y-4">
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">Partner</label>
                <select
                  value={taskPartnerId}
                  onChange={(e) => setTaskPartnerId(e.target.value)}
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                >
                  {partners.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.promoCode})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Task Deliverable
                </label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Share promo reel with 5 logistics leads"
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">Channel</label>
                  <select
                    value={taskChannel}
                    onChange={(e) => setTaskChannel(e.target.value as PartnerTaskChannel)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  >
                    {CHANNELS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">Due Date</label>
                  <input
                    type="date"
                    value={taskDueDate}
                    onChange={(e) => setTaskDueDate(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={taskNotes}
                  onChange={(e) => setTaskNotes(e.target.value)}
                  placeholder="Campaign instructions or promo guidelines..."
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setTaskModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-safesync-navy text-on-primary font-label text-label-md hover:bg-primary-container"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
