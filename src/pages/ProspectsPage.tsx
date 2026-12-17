import React, { useMemo, useState } from 'react';
import { ArrowRightCircle, LayoutGrid, List, Plus, Search, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { ProspectStage } from '../types/crm';
import { formatKesFull, formatKesMillions } from '../utils/formatters';

const STAGES: ProspectStage[] = ['Lead', 'Qualified', 'Proposal Sent', 'Negotiation'];

export const ProspectsPage: React.FC = () => {
  const {
    prospects,
    staff,
    partners,
    currentUser,
    currentRole,
    addProspect,
    advanceProspectStage,
    convertProspectToClient,
  } = useCrm();

  const isRepOnly = currentRole === 'Sales Rep';
  const quotaReps = useMemo(
    () => staff.filter((s) => s.status === 'Active' && s.isQuotaCarrying),
    [staff]
  );

  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [search, setSearch] = useState('');
  const [repFilter, setRepFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // New Prospect form
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Logistics');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('320000');
  const [stage, setStage] = useState<ProspectStage>('Qualified');
  const [expectedCloseDate, setExpectedCloseDate] = useState(() =>
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [repId, setRepId] = useState(
    currentUser.isQuotaCarrying ? currentUser.id : quotaReps[0]?.id ?? currentUser.id
  );
  const [promoCode, setPromoCode] = useState('');
  const [notes, setNotes] = useState('');

  const filteredProspects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return prospects.filter((p) => {
      if (isRepOnly && p.repId !== currentUser.id) return false;
      const matchSearch =
        !q ||
        p.companyName.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q);
      const matchRep = isRepOnly || !repFilter || p.repId === repFilter;
      return matchSearch && matchRep;
    });
  }, [prospects, isRepOnly, currentUser.id, search, repFilter]);

  const totalPipeline = filteredProspects.reduce((sum, p) => sum + p.estimatedValue, 0);

  const handleOpenModal = () => {
    setRepId(currentUser.isQuotaCarrying ? currentUser.id : quotaReps[0]?.id ?? currentUser.id);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim()) return;
    const probabilityByStage: Record<ProspectStage, number> = {
      Lead: 25,
      Qualified: 45,
      'Proposal Sent': 65,
      Negotiation: 80,
      'Closed Won': 100,
    };
    addProspect({
      companyName: companyName.trim(),
      industry: industry.trim() || 'Enterprise',
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim() || 'contact@prospect.co.ke',
      estimatedValue: Math.max(Number(estimatedValue) || 0, 10000),
      probability: probabilityByStage[stage],
      stage,
      expectedCloseDate,
      repId: isRepOnly ? currentUser.id : repId,
      promoCode: promoCode.trim() ? promoCode.trim().toUpperCase() : undefined,
      notes: notes.trim(),
    });
    setCompanyName('');
    setContactName('');
    setContactEmail('');
    setPromoCode('');
    setNotes('');
    setModalOpen(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-variant">
          {isRepOnly
            ? 'Your active sales pipeline and deals ready to convert into Paying Clients.'
            : 'Track active deals across pipeline stages and convert closed deals into Paying Clients.'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded border border-outline-variant bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-sm ${
                viewMode === 'board'
                  ? 'bg-safesync-navy text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-label text-label-sm ${
                viewMode === 'table'
                  ? 'bg-safesync-navy text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>
          <button
            type="button"
            onClick={handleOpenModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client Lead</span>
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <section className="bg-surface border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm min-w-[200px]">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client lead or contact..."
              className="w-full pl-9 pr-3 py-2 rounded border border-outline-variant bg-surface font-body text-body-sm text-on-surface"
            />
          </div>
          {!isRepOnly && (
            <select
              aria-label="Filter client leads by rep"
              value={repFilter}
              onChange={(e) => setRepFilter(e.target.value)}
              className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface"
            >
              <option value="">All Representatives</option>
              {quotaReps.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="font-body text-body-sm text-on-surface-variant tabular-nums">
          <span>
            <strong className="text-on-surface">{filteredProspects.length}</strong> active client leads &bull;{' '}
            <strong className="text-on-surface font-mono">{formatKesMillions(totalPipeline)}</strong> total pipeline
          </span>
        </div>
      </section>

      {viewMode === 'board' ? (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
          {STAGES.map((colStage) => {
            const items = filteredProspects.filter((p) => p.stage === colStage);
            const colSum = items.reduce((sum, p) => sum + p.estimatedValue, 0);
            return (
              <div
                key={colStage}
                className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden"
              >
                <div className="px-4 py-3 bg-surface-subtle border-b border-outline-variant flex items-center justify-between">
                  <div>
                    <h2 className="font-headline text-title-md text-on-surface">{colStage}</h2>
                    <p className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                      {formatKesFull(colSum)}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface font-mono text-label-sm tabular-nums">
                    {items.length}
                  </span>
                </div>

                <div className="p-3 space-y-3">
                  {items.length === 0 ? (
                    <p className="py-6 text-center font-body text-body-sm text-on-surface-variant">
                      No deals in {colStage}
                    </p>
                  ) : (
                    items.map((p) => {
                      const rep = staff.find((s) => s.id === p.repId);
                      return (
                        <article
                          key={p.id}
                          className="p-3.5 rounded border border-outline-variant bg-surface space-y-2.5"
                        >
                          <div>
                            <h3 className="font-body text-body-md font-medium text-on-surface">
                              {p.companyName}
                            </h3>
                            <p className="font-body text-body-sm text-on-surface-variant">
                              {p.contactName} &bull; {p.industry}
                            </p>
                          </div>

                          <div className="flex items-center justify-between font-mono text-mono-md tabular-nums">
                            <span className="text-on-surface font-semibold">
                              {formatKesFull(p.estimatedValue)}
                            </span>
                            <span className="text-on-surface-variant">{p.probability}%</span>
                          </div>

                          <div className="text-body-sm text-on-surface-variant flex items-center justify-between gap-2">
                            <span>
                              {rep?.name ?? 'Rep'}
                              {p.promoCode ? ` • ${p.promoCode}` : ''}
                            </span>
                            <span className="tabular-nums shrink-0">{p.expectedCloseDate}</span>
                          </div>

                          <div className="pt-2 border-t border-outline-variant flex items-center justify-between gap-2">
                            <select
                              aria-label={`Stage for ${p.companyName}`}
                              value={p.stage}
                              onChange={(e) =>
                                advanceProspectStage(p.id, e.target.value as ProspectStage)
                              }
                              className="rounded border border-outline-variant bg-surface-subtle px-2 py-1 font-body text-label-sm text-on-surface"
                            >
                              {STAGES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => convertProspectToClient(p.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-success-container text-on-success-container hover:opacity-90 font-label text-label-sm whitespace-nowrap"
                              title="Convert to Paying Client"
                            >
                              <ArrowRightCircle className="w-3.5 h-3.5" />
                              <span>Convert</span>
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Client Lead</th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Owner</th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                    Est. Value
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                    Probability
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Stage</th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {filteredProspects.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center font-body text-body-md text-on-surface-variant">
                      {prospects.length === 0
                        ? 'No client leads in the pipeline yet.'
                        : 'No client leads match your current filters.'}
                    </td>
                  </tr>
                ) : (
                  filteredProspects.map((p) => {
                    const rep = staff.find((s) => s.id === p.repId);
                    return (
                      <tr key={p.id} className="hover:bg-surface-subtle">
                        <td className="px-4 py-3.5">
                          <p className="font-body text-body-md font-medium text-on-surface">
                            {p.companyName}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">
                            {p.contactName} &bull; Close {p.expectedCloseDate}
                            {p.promoCode ? ` • Promo: ${p.promoCode}` : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-body text-body-md text-on-surface whitespace-nowrap">
                          {rep?.name ?? 'Rep'}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface text-right tabular-nums whitespace-nowrap">
                          {formatKesFull(p.estimatedValue)}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface-variant text-right tabular-nums">
                          {p.probability}%
                        </td>
                        <td className="px-4 py-3.5">
                          <select
                            aria-label={`Stage for ${p.companyName}`}
                            value={p.stage}
                            onChange={(e) =>
                              advanceProspectStage(p.id, e.target.value as ProspectStage)
                            }
                            className="rounded border border-outline-variant bg-surface px-2.5 py-1.5 font-body text-body-sm text-on-surface"
                          >
                            {STAGES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => convertProspectToClient(p.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-sm"
                          >
                            <ArrowRightCircle className="w-3.5 h-3.5" />
                            <span>Convert to Paying</span>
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
      )}

      {/* Add Prospect Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-safesync-navy/50"
            onClick={() => setModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-surface border border-outline-variant rounded-md shadow-xl w-full max-w-lg z-10 overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
              <h3 className="font-headline text-title-lg text-on-surface">Add New Client Lead</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Lake Basin Logistics"
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Contact Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Alice Otieno"
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Estimated Value (KES)
                  </label>
                  <input
                    type="number"
                    min={10000}
                    step={10000}
                    required
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-mono text-mono-md text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Pipeline Stage
                  </label>
                  <select
                    value={stage}
                    onChange={(e) => setStage(e.target.value as ProspectStage)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Expected Close Date
                  </label>
                  <input
                    type="date"
                    value={expectedCloseDate}
                    onChange={(e) => setExpectedCloseDate(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                {!isRepOnly && (
                  <div>
                    <label className="block font-label text-label-md text-on-surface mb-1">
                      Assigned Rep
                    </label>
                    <select
                      value={repId}
                      onChange={(e) => setRepId(e.target.value)}
                      className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                    >
                      {quotaReps.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className={isRepOnly ? 'sm:col-span-2' : ''}>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Partner Promo Code (Optional)
                  </label>
                  <select
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  >
                    <option value="">Direct (No Promo Code)</option>
                    {partners
                      .filter((p) => p.status === 'Active')
                      .map((p) => (
                        <option key={p.id} value={p.promoCode}>
                          {p.promoCode} — {p.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Deal Notes
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Key stakeholders or procurement timeline..."
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-safesync-navy text-on-primary font-label text-label-md hover:bg-primary-container"
                >
                  Create Client Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
