import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Copy } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { PartnerTaskStatus } from '../types/crm';
import { formatKesFull } from '../utils/formatters';

export const PartnerPortalPage: React.FC = () => {
  const {
    currentPartner,
    partnerTasks,
    clients,
    prospects,
    updatePartnerTaskStatus,
    showToast,
  } = useCrm();

  const [copied, setCopied] = useState(false);

  const myTasks = useMemo(() => {
    if (!currentPartner) return [];
    return partnerTasks.filter((t) => t.partnerId === currentPartner.id);
  }, [partnerTasks, currentPartner]);

  const myReferrals = useMemo(() => {
    if (!currentPartner) return [];
    const code = currentPartner.promoCode.toUpperCase();
    const clientRefs = clients
      .filter((c) => (c.promoCode ?? '').toUpperCase() === code)
      .map((c) => ({
        id: c.id,
        companyName: c.companyName,
        city: c.city,
        stageLabel: c.status,
        isPaying: c.status === 'Paying',
        commission:
          c.status === 'Paying'
            ? Math.round((c.monthlyValue * currentPartner.commissionRatePct) / 100)
            : 0,
        date: c.onboardedDate,
      }));
    const leadRefs = prospects
      .filter((p) => (p.promoCode ?? '').toUpperCase() === code)
      .map((p) => ({
        id: p.id,
        companyName: p.companyName,
        city: p.industry,
        stageLabel: `Lead (${p.stage})`,
        isPaying: false,
        commission: 0,
        date: p.expectedCloseDate,
      }));
    return [...clientRefs, ...leadRefs];
  }, [currentPartner, clients, prospects]);

  if (!currentPartner) {
    return null;
  }

  const isPreviewPlaceholder = currentPartner.id === 'partner-preview';
  const payingCount = myReferrals.filter((r) => r.isPaying).length;
  const pendingCount = myReferrals.length - payingCount;
  const totalCommission = myReferrals.reduce((sum, r) => sum + r.commission, 0);

  const handleCopyCode = async () => {
    if (isPreviewPlaceholder) {
      showToast('Add an external partner in Partners & Promos to issue a live promo code.');
      return;
    }
    try {
      await navigator.clipboard.writeText(currentPartner.promoCode);
      setCopied(true);
      showToast(`Copied your promo code ${currentPartner.promoCode}.`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast(`Your promo code is ${currentPartner.promoCode}`);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-variant">
          {isPreviewPlaceholder ? (
            'Isolated external partner preview. Add a partner under Partners & Promos (as Super Admin or Operations Manager) to populate live promo codes and tasks.'
          ) : (
            <>
              Welcome, <strong className="text-on-surface">{currentPartner.name}</strong>. Complete assigned tasks and share your promo code to earn commission on paying clients.
            </>
          )}
        </p>
      </div>

      {/* Shareable Promo Code Strip */}
      <section className="bg-safesync-navy text-on-primary rounded-md p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-label text-label-sm text-on-primary-container">
            {isPreviewPlaceholder ? 'Partner Promo Code (Not Yet Assigned)' : 'Your Active SafeSync Promo Code'}
          </span>
          <p className="font-mono text-headline-lg text-on-primary mt-1 tracking-wide">
            {currentPartner.promoCode}
          </p>
          <p className="font-body text-body-sm text-on-primary-container mt-1">
            Commission rate: {currentPartner.commissionRatePct}% on every settled paying client brought in with this code
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-safesync-red text-on-secondary hover:opacity-95 font-label text-label-md whitespace-nowrap transition-opacity"
        >
          {copied ? <ClipboardCheck className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Code Copied' : 'Copy Promo Code'}</span>
        </button>
      </section>

      {/* 3 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Paying Clients Referred</span>
          <p className="font-headline text-display-lg text-success tabular-nums mt-2">
            {payingCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Settled accounts using {currentPartner.promoCode}
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Pending / In Pipeline</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {pendingCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            Onboarding or under SafeSync sales review
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Commission Earned</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {formatKesFull(totalCommission)}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            December 2026 payout balance
          </p>
        </article>
      </section>

      {/* Assigned Tasks + Referral Status */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant">
            <h2 className="font-headline text-title-lg text-on-surface">
              My Assigned Tasks ({myTasks.length})
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Update task progress as you complete outreach and social campaigns
            </p>
          </div>
          <div className="divide-y divide-outline-variant">
            {myTasks.length === 0 ? (
              <p className="p-6 text-center font-body text-body-sm text-on-surface-variant">
                No tasks currently assigned to you.
              </p>
            ) : (
              myTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-surface-subtle"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-md font-medium text-on-surface">
                      {task.title}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                      {task.channel} &bull; Due {task.dueDate}
                      {task.notes ? ` • ${task.notes}` : ''}
                    </p>
                  </div>
                  <select
                    aria-label={`Update status for ${task.title}`}
                    value={task.status}
                    onChange={(e) =>
                      updatePartnerTaskStatus(task.id, e.target.value as PartnerTaskStatus)
                    }
                    className="rounded border border-outline-variant bg-surface px-2.5 py-1.5 font-body text-body-sm text-on-surface shrink-0"
                  >
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="xl:col-span-5 bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-5 border-b border-outline-variant">
            <h2 className="font-headline text-title-lg text-on-surface">
              My Promo Referrals ({myReferrals.length})
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Organizations linked to {currentPartner.promoCode}
            </p>
          </div>
          <div className="divide-y divide-outline-variant">
            {myReferrals.length === 0 ? (
              <p className="p-6 text-center font-body text-body-sm text-on-surface-variant">
                No signups recorded with your promo code yet.
              </p>
            ) : (
              myReferrals.map((ref) => (
                <div
                  key={ref.id}
                  className="p-4 flex items-center justify-between gap-3 hover:bg-surface-subtle"
                >
                  <div className="min-w-0">
                    <p className="font-body text-body-md font-medium text-on-surface truncate">
                      {ref.companyName}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {ref.city} &bull; {ref.date}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        ref.isPaying
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {ref.stageLabel}
                    </span>
                    {ref.commission > 0 && (
                      <p className="font-mono text-label-sm text-success tabular-nums mt-1">
                        +{formatKesFull(ref.commission)}
                      </p>
                    )}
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
