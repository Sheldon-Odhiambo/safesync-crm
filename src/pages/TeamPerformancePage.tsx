import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Building2, Download, ExternalLink, X } from 'lucide-react';
import { ComputedRepPerformance, useCrm } from '../context/CrmContext';
import { PerformanceTierKey, ReportingPeriod } from '../types/crm';
import { exportRowsToCsv, formatKesFull, formatKesMillions } from '../utils/formatters';

type SortField = 'pct' | 'target' | 'achieved' | 'paying' | 'others' | 'name';

export const TeamPerformancePage: React.FC = () => {
  const {
    staff,
    clients,
    activities,
    settings,
    getPerformanceForPeriod,
    getTierInfo,
    showToast,
    updateClientStatus,
    setActivePage,
  } = useCrm();

  const [tierFilter, setTierFilter] = useState<PerformanceTierKey | ''>('');
  const [empFilter, setEmpFilter] = useState<string>('');
  const [period, setPeriod] = useState<ReportingPeriod>('Dec 2026');
  const [sortField, setSortField] = useState<SortField>('pct');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);

  const perf = getPerformanceForPeriod(period);

  const filteredRows = useMemo(() => {
    const base = perf.rows.filter((row) => {
      const matchEmp = !empFilter || row.staff.name === empFilter;
      const matchTier = !tierFilter || row.tier === tierFilter;
      return matchEmp && matchTier;
    });

    return [...base].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') {
        cmp = a.staff.name.localeCompare(b.staff.name);
      } else {
        cmp = a[sortField] - b[sortField];
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [perf.rows, empFilter, tierFilter, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handlePeriodChange = (nextPeriod: ReportingPeriod) => {
    setPeriod(nextPeriod);
    showToast(`Loaded ${nextPeriod} performance.`);
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      `safesync-team-performance-${period.replace(/\s+/g, '-').toLowerCase()}.csv`,
      ['Employee', 'Role', 'Region', 'Target (KES)', 'Achievement (KES)', 'Paying Clients', 'Other Clients', 'Attainment %', 'Rating'],
      filteredRows.map((r) => [
        r.staff.name,
        r.staff.roleTitle,
        r.staff.region,
        r.target,
        r.achieved,
        r.paying,
        r.others,
        `${r.pct}%`,
        getTierInfo(r.pct, r.target > 0).label,
      ])
    );
    showToast(`Exported ${filteredRows.length} employee rows to CSV.`);
  };

  const selectedRepRow: ComputedRepPerformance | null = useMemo(() => {
    if (!selectedRepId) return null;
    return perf.rows.find((r) => r.staff.id === selectedRepId) ?? null;
  }, [selectedRepId, perf.rows]);

  const selectedRepClients = useMemo(() => {
    if (!selectedRepId) return [];
    return clients.filter((c) => c.repId === selectedRepId);
  }, [clients, selectedRepId]);

  const selectedRepActivities = useMemo(() => {
    if (!selectedRepId) return [];
    return activities.filter((a) => a.repId === selectedRepId).slice(0, 4);
  }, [activities, selectedRepId]);

  const activeStaffOptions = staff.filter((s) => s.status === 'Active' && s.isQuotaCarrying);

  return (
    <>
      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-variant">
          Management oversight of quota attainment, paying clients brought in, and performance ratings.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by performance tier"
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as PerformanceTierKey | '')}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-safesync-navy/20"
          >
            <option value="">All Performance Tiers</option>
            <option value="Better">{settings.betterThresholdPct}%+ Better</option>
            <option value="Good">
              {settings.goodThresholdPct}%–{settings.betterThresholdPct - 1}% Good
            </option>
            <option value="Worse">20% &amp; Below Worse</option>
          </select>

          <select
            aria-label="Filter by employee"
            value={empFilter}
            onChange={(e) => setEmpFilter(e.target.value)}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-safesync-navy/20"
          >
            <option value="">All Sales Representatives</option>
            {activeStaffOptions.map((member) => (
              <option key={member.id} value={member.name}>
                {member.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Reporting period"
            value={period}
            onChange={(e) => handlePeriodChange(e.target.value as ReportingPeriod)}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-safesync-navy/20"
          >
            <option value="Dec 2026">December 2026</option>
            <option value="Q4 2026">Q4 2026</option>
            <option value="Nov 2026">November 2026</option>
          </select>
        </div>
      </div>

      {/* Performance Tier Legend Strip */}
      <section className="bg-surface border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <span className="font-label text-label-md text-on-surface">
          Sales Performance Grading Scale (Based on Paying Clients Brought In):
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setTierFilter((prev) => (prev === 'Worse' ? '' : 'Worse'))}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-md transition-opacity ${
              tierFilter && tierFilter !== 'Worse' ? 'opacity-50 hover:opacity-80' : ''
            }`}
          >
            <span>20% &amp; Below — Worse</span>
          </button>
          <button
            type="button"
            onClick={() => setTierFilter((prev) => (prev === 'Good' ? '' : 'Good'))}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-md transition-opacity ${
              tierFilter && tierFilter !== 'Good' ? 'opacity-50 hover:opacity-80' : ''
            }`}
          >
            <span>{settings.goodThresholdPct}% — Good</span>
          </button>
          <button
            type="button"
            onClick={() => setTierFilter((prev) => (prev === 'Better' ? '' : 'Better'))}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-md transition-opacity ${
              tierFilter && tierFilter !== 'Better' ? 'opacity-50 hover:opacity-80' : ''
            }`}
          >
            <span>{settings.betterThresholdPct}%+ — Better</span>
          </button>
        </div>
      </section>

      {/* 4 Team KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Total Team Target</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {formatKesMillions(perf.totalTarget)}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {perf.rows.length} active sales representatives
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Total Team Achievement</span>
          <p className="font-headline text-display-lg text-success tabular-nums mt-2">
            {formatKesMillions(perf.totalAchieved)}
          </p>
          <p className="font-body text-body-sm text-success mt-1">
            {perf.overallPct}% overall attainment
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Paying Clients Brought In</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {perf.totalPaying}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {perf.totalOthers} non-paying / onboarding
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            Reps at {settings.betterThresholdPct}%+ (Better)
          </span>
          <p className="font-headline text-display-lg text-safesync-red tabular-nums mt-2">
            {perf.betterCount} / {perf.rows.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {perf.goodCount} Good ({settings.goodThresholdPct}%) &bull; {perf.worseCount} Worse (20%)
          </p>
        </article>
      </section>

      {/* Staff Performance Table */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              Individual Employee Performance
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Quota attainment, paying vs. other clients, and performance tier rating
            </p>
          </div>
          <div className="flex items-center gap-2">
            {(tierFilter || empFilter) && (
              <button
                type="button"
                onClick={() => {
                  setTierFilter('');
                  setEmpFilter('');
                }}
                className="px-3 py-1.5 rounded border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-subtle font-label text-label-md whitespace-nowrap"
              >
                Clear Filters
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-on-surface"
                  >
                    <span>Employee</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('target')}
                    className="inline-flex items-center justify-end gap-1 hover:text-on-surface ml-auto"
                  >
                    <span>{period === 'Q4 2026' ? 'Q4 Target' : 'Monthly Target'}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('achieved')}
                    className="inline-flex items-center justify-end gap-1 hover:text-on-surface ml-auto"
                  >
                    <span>Achievement</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('paying')}
                    className="inline-flex items-center justify-end gap-1 hover:text-on-surface ml-auto"
                  >
                    <span>Paying Clients</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('others')}
                    className="inline-flex items-center justify-end gap-1 hover:text-on-surface ml-auto"
                  >
                    <span>Other Clients</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  <button
                    type="button"
                    onClick={() => handleSort('pct')}
                    className="inline-flex items-center gap-1 hover:text-on-surface"
                  >
                    <span>Performance</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 font-label text-label-md text-on-surface-variant">
                  Rating
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center">
                    <p className="font-body text-body-md text-on-surface-variant">
                      No sales representatives match the selected filters.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setTierFilter('');
                        setEmpFilter('');
                      }}
                      className="mt-3 px-4 py-2 rounded bg-safesync-navy text-on-primary font-label text-label-md hover:bg-primary-container"
                    >
                      Reset Filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const info = getTierInfo(row.pct, row.target > 0);
                  return (
                    <tr
                      key={row.staff.id}
                      onClick={() => setSelectedRepId(row.staff.id)}
                      className="hover:bg-surface-subtle cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-4">
                        <p className="font-body text-body-md text-on-surface font-medium">
                          {row.staff.name}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {row.staff.roleTitle} &bull; {row.staff.region}
                        </p>
                      </td>
                      <td className="px-4 py-4 font-mono text-mono-md text-on-surface text-right tabular-nums whitespace-nowrap">
                        {formatKesFull(row.target)}
                      </td>
                      <td className="px-4 py-4 font-mono text-mono-md text-on-surface text-right tabular-nums whitespace-nowrap">
                        {formatKesFull(row.achieved)}
                      </td>
                      <td className="px-4 py-4 font-mono text-mono-md text-success text-right tabular-nums">
                        {row.paying}
                      </td>
                      <td className="px-4 py-4 font-mono text-mono-md text-on-surface-variant text-right tabular-nums">
                        {row.others}
                      </td>
                      <td className="px-4 py-4 min-w-[160px]">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 rounded-full bg-surface-container overflow-hidden">
                            <div
                              className={`h-full ${info.barCls} rounded-full transition-all`}
                              style={{ width: `${Math.min(row.pct, 100)}%` }}
                            />
                          </div>
                          <span className="font-mono text-mono-md text-on-surface tabular-nums w-11 text-right">
                            {row.pct}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-label-md ${info.badgeCls}`}
                        >
                          {info.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rep Performance Drilldown Slide-over */}
      {selectedRepRow && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-safesync-navy/40"
            onClick={() => setSelectedRepId(null)}
            aria-hidden="true"
          />
          <aside className="relative w-full max-w-lg bg-surface h-full shadow-2xl border-l border-outline-variant flex flex-col z-10 overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-safesync-navy text-on-primary flex items-center justify-center font-label text-label-md">
                  {selectedRepRow.staff.initials}
                </div>
                <div>
                  <h3 className="font-headline text-title-lg text-on-surface">
                    {selectedRepRow.staff.name}
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {selectedRepRow.staff.roleTitle} &bull; {selectedRepRow.staff.region}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRepId(null)}
                aria-label="Close rep details"
                className="p-1.5 rounded border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-md border border-outline-variant bg-surface-subtle">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {period} Achievement
                  </span>
                  <p className="font-headline text-headline-md text-on-surface tabular-nums mt-1">
                    {formatKesFull(selectedRepRow.achieved)}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5 tabular-nums">
                    of {formatKesFull(selectedRepRow.target)} ({selectedRepRow.pct}%)
                  </p>
                </div>
                <div className="p-4 rounded-md border border-outline-variant bg-surface-subtle">
                  <span className="font-label text-label-sm text-on-surface-variant">
                    Client Portfolio
                  </span>
                  <p className="font-headline text-headline-md text-success tabular-nums mt-1">
                    {selectedRepRow.paying} Paying
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant mt-0.5 tabular-nums">
                    {selectedRepRow.others} onboarding / non-paying
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-headline text-title-md text-on-surface">
                    Assigned Accounts (December)
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRepId(null);
                      setActivePage('clients');
                    }}
                    className="inline-flex items-center gap-1 font-label text-label-sm text-info hover:underline"
                  >
                    <span>Manage in Clients</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>

                <div className="divide-y divide-outline-variant border border-outline-variant rounded-md overflow-hidden">
                  {selectedRepClients.length === 0 ? (
                    <p className="p-4 text-center font-body text-body-sm text-on-surface-variant bg-surface">
                      No client accounts assigned yet.
                    </p>
                  ) : (
                    selectedRepClients.map((client) => (
                      <div
                        key={client.id}
                        className="p-3.5 bg-surface flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <Building2 className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
                            <p className="font-body text-body-md text-on-surface font-medium truncate">
                              {client.companyName}
                            </p>
                          </div>
                          <p className="font-mono text-mono-md text-on-surface-variant tabular-nums mt-0.5">
                            {formatKesFull(client.monthlyValue)} &bull; {client.city}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {client.status !== 'Paying' ? (
                            <button
                              type="button"
                              onClick={() => updateClientStatus(client.id, 'Paying')}
                              className="px-2.5 py-1 rounded bg-safesync-navy text-on-primary font-label text-label-sm hover:bg-primary-container whitespace-nowrap"
                            >
                              Mark Paying
                            </button>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                              Paying
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-headline text-title-md text-on-surface mb-3">
                  Recent Sales Activities
                </h4>
                {selectedRepActivities.length === 0 ? (
                  <p className="font-body text-body-sm text-on-surface-variant">
                    No activities logged for this representative yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {selectedRepActivities.map((act) => (
                      <div
                        key={act.id}
                        className="p-3 rounded border border-outline-variant bg-surface-subtle flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-body text-body-sm font-medium text-on-surface truncate">
                            {act.title}
                          </p>
                          <p className="font-body text-label-sm text-on-surface-variant">
                            {act.accountName} &bull; {act.dueDate} {act.dueTime}
                          </p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded font-label text-label-sm shrink-0 ${
                            act.status === 'Completed'
                              ? 'bg-success-container text-on-success-container'
                              : act.status === 'Overdue'
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-info-container text-on-info-container'
                          }`}
                        >
                          {act.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
