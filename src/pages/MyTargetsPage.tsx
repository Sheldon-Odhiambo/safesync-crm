import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatKesFull } from '../utils/formatters';

export const MyTargetsPage: React.FC = () => {
  const {
    currentUser,
    currentRole,
    staff,
    clients,
    prospects,
    settings,
    getTierInfo,
    updateStaffMember,
    updateClientStatus,
    setActivePage,
  } = useCrm();

  const quotaCarryingStaff = useMemo(
    () => staff.filter((s) => s.status === 'Active' && s.isQuotaCarrying),
    [staff]
  );

  const defaultRepId = currentUser.isQuotaCarrying
    ? currentUser.id
    : quotaCarryingStaff[0]?.id ?? currentUser.id;

  const [inspectedRepId, setInspectedRepId] = useState(defaultRepId);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState(String(currentUser.monthlyTarget));

  useEffect(() => {
    if (currentRole === 'Sales Rep') {
      setInspectedRepId(currentUser.id);
      setEditingTarget(false);
    } else if (!currentUser.isQuotaCarrying) {
      setInspectedRepId(quotaCarryingStaff[0]?.id ?? currentUser.id);
      setEditingTarget(false);
    } else {
      setInspectedRepId(currentUser.id);
      setEditingTarget(false);
    }
  }, [currentRole, currentUser.id, currentUser.isQuotaCarrying, quotaCarryingStaff]);

  const targetRep = useMemo(
    () =>
      currentRole === 'Sales Rep'
        ? currentUser
        : staff.find((s) => s.id === inspectedRepId) ?? currentUser,
    [currentRole, staff, inspectedRepId, currentUser]
  );

  const canInspectOthers = currentRole === 'Super Admin' || currentRole === 'Operations Manager';
  const canApproveTargets = currentRole === 'Super Admin';

  const repClients = useMemo(
    () => clients.filter((c) => c.repId === targetRep.id),
    [clients, targetRep.id]
  );

  const repProspects = useMemo(
    () => prospects.filter((p) => p.repId === targetRep.id),
    [prospects, targetRep.id]
  );

  const payingClients = repClients.filter((c) => c.status === 'Paying');
  const otherClients = repClients.filter((c) => c.status !== 'Paying');
  const achieved = payingClients.reduce((sum, c) => sum + c.monthlyValue, 0);
  const pct = targetRep.monthlyTarget > 0 ? Math.round((achieved / targetRep.monthlyTarget) * 100) : 0;
  const remaining = Math.max(targetRep.monthlyTarget - achieved, 0);
  const tier = getTierInfo(pct, targetRep.monthlyTarget > 0);

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(targetInput);
    if (!Number.isFinite(numeric) || numeric < 0) return;
    updateStaffMember(targetRep.id, { monthlyTarget: Math.round(numeric) });
    setEditingTarget(false);
  };

  return (
    <>
      {/* Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-variant">
          {currentRole === 'Sales Rep'
            ? 'Your personal quota attainment, paying client contributions, and milestone tracking for December 2026.'
            : 'Quota attainment, paying client contributions, and milestone tracking for December 2026.'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {canInspectOthers && (
            <select
              aria-label="Inspect representative targets"
              value={targetRep.id}
              onChange={(e) => {
                const nextId = e.target.value;
                setInspectedRepId(nextId);
                const found = staff.find((s) => s.id === nextId);
                if (found) setTargetInput(String(found.monthlyTarget));
                setEditingTarget(false);
              }}
              className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface"
            >
              {quotaCarryingStaff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.region})
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => setActivePage('clients')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Paying Client</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-on-surface-variant">Monthly Target</span>
            {canApproveTargets && !editingTarget && (
              <button
                type="button"
                onClick={() => {
                  setTargetInput(String(targetRep.monthlyTarget));
                  setEditingTarget(true);
                }}
                aria-label="Edit monthly target"
                title="Approve / adjust target (Super Admin)"
                className="p-1 rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-subtle"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {editingTarget ? (
            <form onSubmit={handleSaveTarget} className="mt-2 flex items-center gap-2">
              <input
                type="number"
                min={0}
                step={50000}
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="w-full rounded border border-outline bg-surface px-2.5 py-1.5 font-mono text-mono-md text-on-surface"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded bg-safesync-navy text-on-primary font-label text-label-sm"
              >
                Save
              </button>
            </form>
          ) : (
            <p className="font-headline text-headline-lg text-on-surface tabular-nums mt-2">
              {formatKesFull(targetRep.monthlyTarget)}
            </p>
          )}
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {targetRep.roleTitle} &bull; {targetRep.region}
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Current Achievement</span>
          <p className="font-headline text-headline-lg text-success tabular-nums mt-2">
            {formatKesFull(achieved)}
          </p>
          <p className="font-body text-body-sm text-success mt-1 tabular-nums">
            {pct}% of monthly quota
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Paying Clients</span>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums mt-2">
            {payingClients.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {otherClients.length} non-paying / onboarding
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Remaining to Quota</span>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums mt-2">
            {targetRep.monthlyTarget === 0
              ? 'Not Set'
              : remaining === 0
              ? 'Quota Met'
              : formatKesFull(remaining)}
          </p>
          <div className="mt-1.5">
            <span className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${tier.badgeCls}`}>
              {tier.label}
            </span>
          </div>
        </article>
      </section>

      {/* Quota Milestone Progress Track */}
      <section className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              Performance Tier Progress
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Milestones calibrated against SafeSync grading thresholds
            </p>
          </div>
          <span className="font-mono text-title-md text-on-surface tabular-nums">{pct}%</span>
        </div>

        <div className="relative h-4 rounded-full bg-surface-container overflow-hidden">
          <div
            className={`h-full ${tier.barCls} rounded-full transition-all`}
            style={{ width: `${Math.min(pct, 100)}%` }}
          />
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-on-surface/30"
            style={{ left: '20%' }}
            title="20% Worse"
          />
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-on-surface/30"
            style={{ left: `${settings.goodThresholdPct}%` }}
            title={`${settings.goodThresholdPct}% Good`}
          />
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-safesync-navy/70"
            style={{ left: `${settings.betterThresholdPct}%` }}
            title={`${settings.betterThresholdPct}% Better`}
          />
        </div>

        <div className="grid grid-cols-4 gap-2 mt-3 font-label text-label-sm text-on-surface-variant">
          <div>0% Start</div>
          <div>20% Worse Cap</div>
          <div>{settings.goodThresholdPct}% Good</div>
          <div className="text-right">{settings.betterThresholdPct}%+ Better / 100% Quota</div>
        </div>
      </section>

      {/* Assigned Clients + Pipeline */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant">
            <h2 className="font-headline text-title-lg text-on-surface">
              {targetRep.name}&rsquo;s December Client Accounts ({repClients.length})
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Only settled Paying clients count toward monthly achievement
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-subtle border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Company</th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                    Value (KES)
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Status</th>
                  <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {repClients.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center font-body text-body-sm text-on-surface-variant">
                      No client accounts assigned yet.
                    </td>
                  </tr>
                ) : (
                  repClients.map((client) => (
                    <tr key={client.id} className="hover:bg-surface-subtle">
                      <td className="px-4 py-3.5">
                        <p className="font-body text-body-md font-medium text-on-surface">
                          {client.companyName}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {client.contactName} &bull; {client.city}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface text-right tabular-nums whitespace-nowrap">
                        {formatKesFull(client.monthlyValue)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            client.status === 'Paying'
                              ? 'bg-success-container text-on-success-container'
                              : client.status === 'Onboarding'
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-error-container text-on-error-container'
                          }`}
                        >
                          {client.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        {client.status !== 'Paying' ? (
                          <button
                            type="button"
                            onClick={() => updateClientStatus(client.id, 'Paying')}
                            className="px-2.5 py-1 rounded bg-safesync-navy text-on-primary font-label text-label-sm hover:bg-primary-container"
                          >
                            Mark Paying
                          </button>
                        ) : (
                          <span className="font-body text-label-sm text-on-surface-variant">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant flex items-center justify-between">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">
                Active Client Leads ({repProspects.length})
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Deals that can close before month-end
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('prospects')}
              className="font-label text-label-md text-safesync-navy hover:underline"
            >
              Open Pipeline
            </button>
          </div>
          <div className="divide-y divide-outline-variant">
            {repProspects.length === 0 ? (
              <p className="p-6 text-center font-body text-body-sm text-on-surface-variant">
                No active client leads currently assigned.
              </p>
            ) : (
              repProspects.map((p) => (
                <div key={p.id} className="p-4 hover:bg-surface-subtle">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-body text-body-md font-medium text-on-surface">
                      {p.companyName}
                    </p>
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      {formatKesFull(p.estimatedValue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {p.stage} &bull; {p.probability}% probability
                    </span>
                    <span className="font-body text-label-sm text-on-surface-variant">
                      Close {p.expectedCloseDate}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </>
  );
};
