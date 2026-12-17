import React from 'react';
import { ArrowRight, CheckSquare, Plus, Square } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { ProspectStage } from '../types/crm';
import { formatKesFull, formatKesMillions } from '../utils/formatters';

const PIPELINE_STAGES: ProspectStage[] = ['Lead', 'Qualified', 'Proposal Sent', 'Negotiation'];

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    currentRole,
    clients,
    prospects,
    activities,
    staff,
    getPerformanceForPeriod,
    getTierInfo,
    toggleActivityStatus,
    setActivePage,
  } = useCrm();

  const isRepOnly = currentRole === 'Sales Rep';
  const decPerf = getPerformanceForPeriod('Dec 2026');

  const scopedClients = isRepOnly
    ? clients.filter((c) => c.repId === currentUser.id)
    : clients;
  const scopedProspects = isRepOnly
    ? prospects.filter((p) => p.repId === currentUser.id)
    : prospects;
  const scopedActivities = isRepOnly
    ? activities.filter((a) => a.repId === currentUser.id)
    : activities;

  const payingClients = scopedClients.filter((c) => c.status === 'Paying');
  const otherClients = scopedClients.filter((c) => c.status !== 'Paying');

  const achievedAmount = isRepOnly
    ? payingClients.reduce((sum, c) => sum + c.monthlyValue, 0)
    : decPerf.totalAchieved;
  const targetAmount = isRepOnly ? currentUser.monthlyTarget : decPerf.totalTarget;
  const attainmentPct =
    targetAmount > 0 ? Math.round((achievedAmount / targetAmount) * 100) : 0;

  const openPipelineValue = scopedProspects.reduce((sum, p) => sum + p.estimatedValue, 0);
  const weightedPipeline = scopedProspects.reduce(
    (sum, p) => sum + (p.estimatedValue * p.probability) / 100,
    0
  );
  const scheduledActivities = scopedActivities.filter((a) => a.status !== 'Completed');
  const recentPayingClients = payingClients.slice(0, 5);

  const personalTier = getTierInfo(attainmentPct, targetAmount > 0);

  return (
    <>
      {/* Welcome & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-body text-body-md text-on-surface-variant">
            Welcome back, <span className="font-semibold text-on-surface">{currentUser.name}</span>.{' '}
            {isRepOnly
              ? 'Your personal December 2026 quota attainment & sales pipeline.'
              : 'December 2026 team sales velocity & pipeline summary.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setActivePage('activities')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Log Activity</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage('prospects')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Client Lead</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            {isRepOnly ? 'My December Attainment' : 'December Attainment'}
          </span>
          <p className="font-headline text-display-lg text-success tabular-nums mt-2">
            {formatKesMillions(achievedAmount)}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {attainmentPct}% of {formatKesMillions(targetAmount)} target
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            {isRepOnly ? 'My Paying Clients' : 'Active Paying Clients'}
          </span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {payingClients.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {otherClients.length} onboarding / non-paying
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            {isRepOnly ? 'My Open Pipeline' : 'Open Pipeline Value'}
          </span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {formatKesMillions(openPipelineValue)}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {formatKesMillions(weightedPipeline)} weighted ({scopedProspects.length} deals)
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">
            {isRepOnly ? 'My Pending Follow-Ups' : 'Pending Follow-Ups'}
          </span>
          <p className="font-headline text-display-lg text-safesync-red tabular-nums mt-2">
            {scheduledActivities.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {scopedActivities.filter((a) => a.status === 'Overdue').length} overdue &bull;{' '}
            {scopedActivities.filter((a) => a.status === 'Completed').length} completed
          </p>
        </article>
      </section>

      {/* Mid Grid: Attainment + Pipeline Stages */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {isRepOnly ? (
          <div className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <h2 className="font-headline text-title-lg text-on-surface">
                    My Quota Progress
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Personal attainment against December 2026 target ({currentUser.region})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage('my-targets')}
                  className="inline-flex items-center gap-1 font-label text-label-md text-safesync-navy hover:underline whitespace-nowrap"
                >
                  <span>My Targets</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-5 rounded-md border border-outline-variant bg-surface-subtle space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-label-md text-on-surface-variant">
                      Current Rating
                    </p>
                    <span
                      className={`inline-block mt-1 px-2.5 py-1 rounded-full font-label text-label-md ${personalTier.badgeCls}`}
                    >
                      {personalTier.label}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="font-label text-label-md text-on-surface-variant">
                      Achieved / Target
                    </p>
                    <p className="font-mono text-title-md text-on-surface tabular-nums mt-1">
                      {formatKesFull(achievedAmount)} / {formatKesFull(targetAmount)}
                    </p>
                  </div>
                </div>

                <div className="relative h-3 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full ${personalTier.barCls}`}
                    style={{ width: `${Math.min(attainmentPct, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between font-body text-body-sm text-on-surface-variant tabular-nums">
                  <span>{payingClients.length} paying clients settled</span>
                  <span>
                    {targetAmount === 0
                      ? 'No monthly target assigned yet'
                      : targetAmount > achievedAmount
                      ? `${formatKesFull(targetAmount - achievedAmount)} remaining to 100%`
                      : '100% monthly quota exceeded'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="xl:col-span-7 bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-headline text-title-lg text-on-surface">
                  Representative Quota Attainment
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  85% threshold marks the Better performance tier
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('team-performance')}
                className="inline-flex items-center gap-1 font-label text-label-md text-safesync-navy hover:underline whitespace-nowrap"
              >
                <span>Full Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              {decPerf.rows.length === 0 ? (
                <p className="py-6 text-center font-body text-body-sm text-on-surface-variant">
                  No quota-carrying representatives configured yet.
                </p>
              ) : (
                decPerf.rows.map((row) => {
                  const tier = getTierInfo(row.pct, row.target > 0);
                return (
                  <div key={row.staff.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-body text-body-md font-medium text-on-surface truncate">
                          {row.staff.name}
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant hidden sm:inline">
                          ({row.paying} paying)
                        </span>
                      </div>
                      <div className="font-mono text-mono-md text-on-surface tabular-nums shrink-0">
                        {formatKesFull(row.achieved)}{' '}
                        <span className="text-on-surface-variant">/ {formatKesFull(row.target)}</span>{' '}
                        <span className="font-semibold ml-1">{row.pct}%</span>
                      </div>
                    </div>
                    <div className="relative h-2.5 rounded-full bg-surface-container overflow-hidden">
                      <div
                        className={`h-full rounded-full ${tier.barCls}`}
                        style={{ width: `${Math.min(row.pct, 100)}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-safesync-navy/50"
                        style={{ left: '85%' }}
                        title="85% Better Tier Threshold"
                      />
                    </div>
                  </div>
                );
              })
              )}
            </div>
          </div>
        )}

        <div className="xl:col-span-5 bg-surface border border-outline-variant rounded-md p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="font-headline text-title-lg text-on-surface">
                  {isRepOnly ? 'My Pipeline by Stage' : 'Pipeline by Stage'}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Active B2B opportunities heading into close
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePage('prospects')}
                className="inline-flex items-center gap-1 font-label text-label-md text-safesync-navy hover:underline whitespace-nowrap"
              >
                <span>Pipeline</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3.5">
              {PIPELINE_STAGES.map((stage) => {
                const items = scopedProspects.filter((p) => p.stage === stage);
                const stageTotal = items.reduce((sum, p) => sum + p.estimatedValue, 0);
                const sharePct =
                  openPipelineValue > 0 ? Math.round((stageTotal / openPipelineValue) * 100) : 0;
                return (
                  <div
                    key={stage}
                    className="p-3.5 rounded-md border border-outline-variant bg-surface-subtle"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-on-surface">{stage}</span>
                      <span className="font-mono text-mono-md text-on-surface tabular-nums">
                        {formatKesFull(stageTotal)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3 mt-2">
                      <div className="flex-1 h-1.5 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className="h-full bg-safesync-navy rounded-full"
                          style={{ width: `${sharePct}%` }}
                        />
                      </div>
                      <span className="font-body text-label-sm text-on-surface-variant tabular-nums">
                        {items.length} {items.length === 1 ? 'deal' : 'deals'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Grid: Recent Paying Clients + Priority Activities */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">
                {isRepOnly ? 'My Recent Paying Clients' : 'Recent Paying Clients'}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Latest settled B2B contracts contributing to December attainment
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('clients')}
              className="font-label text-label-md text-safesync-navy hover:underline whitespace-nowrap"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-outline-variant">
            {recentPayingClients.length === 0 ? (
              <p className="p-6 text-center font-body text-body-sm text-on-surface-variant">
                No settled paying clients yet.
              </p>
            ) : (
              recentPayingClients.map((client) => {
                const rep = staff.find((s) => s.id === client.repId);
                return (
                  <div
                    key={client.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-subtle"
                  >
                    <div className="min-w-0">
                      <p className="font-body text-body-md font-medium text-on-surface truncate">
                        {client.companyName}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant truncate">
                        {rep?.name ?? 'Rep'} &bull; {client.city} &bull; {client.onboardedDate}
                      </p>
                    </div>
                    <span className="font-mono text-mono-md text-success tabular-nums whitespace-nowrap">
                      {formatKesFull(client.monthlyValue)}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">
                {isRepOnly ? 'My Priority Activities' : 'Upcoming & Overdue Activities'}
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Check off completed calls, demos, and onboarding check-ins
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('activities')}
              className="font-label text-label-md text-safesync-navy hover:underline whitespace-nowrap"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-outline-variant">
            {scopedActivities.length === 0 ? (
              <p className="p-6 text-center font-body text-body-sm text-on-surface-variant">
                No activities logged yet.
              </p>
            ) : (
              scopedActivities.slice(0, 5).map((act) => {
                const isDone = act.status === 'Completed';
                const rep = staff.find((s) => s.id === act.repId);
                return (
                  <div
                    key={act.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-subtle"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        toggleActivityStatus(act.id, isDone ? 'Scheduled' : 'Completed')
                      }
                      className="flex items-start gap-3 text-left min-w-0 flex-1"
                    >
                      {isDone ? (
                        <CheckSquare className="w-4 h-4 text-success mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-on-surface-variant mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`font-body text-body-md truncate ${
                            isDone ? 'line-through text-on-surface-variant' : 'text-on-surface font-medium'
                          }`}
                        >
                          {act.title}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant truncate">
                          {act.accountName} &bull; {rep?.name} &bull; {act.dueDate}
                        </p>
                      </div>
                    </button>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${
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
                );
              })
            )}
          </div>
        </div>
      </section>
    </>
  );
};
