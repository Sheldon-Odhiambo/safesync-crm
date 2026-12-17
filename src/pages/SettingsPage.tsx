import React, { useState } from 'react';
import { RotateCcw, Shield } from 'lucide-react';
import { useCrm } from '../context/CrmContext';

export const SettingsPage: React.FC = () => {
  const { settings, currentUser, currentRole, updateSettings, resetDemoData } = useCrm();

  const isSuperAdmin = currentRole === 'Super Admin';

  const [companyName, setCompanyName] = useState(settings.companyName);
  const [betterThresholdPct, setBetterThresholdPct] = useState(String(settings.betterThresholdPct));
  const [goodThresholdPct, setGoodThresholdPct] = useState(String(settings.goodThresholdPct));
  const [weeklyDigestEnabled, setWeeklyDigestEnabled] = useState(settings.weeklyDigestEnabled);
  const [dealAlertsEnabled, setDealAlertsEnabled] = useState(settings.dealAlertsEnabled);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) {
      updateSettings({
        weeklyDigestEnabled,
        dealAlertsEnabled,
      });
      return;
    }

    const better = Math.min(Math.max(Number(betterThresholdPct) || 85, 60), 100);
    const good = Math.min(Math.max(Number(goodThresholdPct) || 50, 25), better - 5);
    updateSettings({
      companyName: companyName.trim() || 'SafeSync Kenya Ltd',
      betterThresholdPct: better,
      goodThresholdPct: good,
      weeklyDigestEnabled,
      dealAlertsEnabled,
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <p className="font-body text-body-md text-on-surface-variant">
        {isSuperAdmin
          ? 'Configure company-wide performance grading thresholds, role security policies, and portal alerts.'
          : 'Manage your personal notification preferences. System-level role and grading settings are restricted to Super Admin.'}
      </p>

      <form
        onSubmit={handleSave}
        className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-outline-variant">
          <h2 className="font-headline text-title-lg text-on-surface">
            {isSuperAdmin ? 'Organization & Grading Scale' : 'Personal Notification Preferences'}
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            {isSuperAdmin
              ? 'Changes immediately update rating badges across Team Performance and My Targets'
              : `Signed in as ${currentUser.name} (${currentRole})`}
          </p>
        </div>

        <div className="p-6 space-y-5">
          {isSuperAdmin && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-outline-variant">
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Reporting Currency
                </label>
                <input
                  type="text"
                  disabled
                  value="KES (Kenyan Shilling)"
                  className="w-full rounded border border-outline-variant bg-surface-subtle px-3 py-2 font-body text-body-sm text-on-surface-variant"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Better Tier Minimum (%)
                </label>
                <input
                  type="number"
                  min={60}
                  max={100}
                  value={betterThresholdPct}
                  onChange={(e) => setBetterThresholdPct(e.target.value)}
                  className="w-full rounded border border-outline-variant px-3 py-2 font-mono text-mono-md text-on-surface"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Good Tier Minimum (%)
                </label>
                <input
                  type="number"
                  min={25}
                  max={80}
                  value={goodThresholdPct}
                  onChange={(e) => setGoodThresholdPct(e.target.value)}
                  className="w-full rounded border border-outline-variant px-3 py-2 font-mono text-mono-md text-on-surface"
                />
              </div>
            </div>
          )}

          <div className="space-y-3">
            <label className="flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-md text-on-surface">Weekly Performance Digest</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Receive Friday quota attainment and pipeline updates
                </p>
              </div>
              <input
                type="checkbox"
                checked={weeklyDigestEnabled}
                onChange={(e) => setWeeklyDigestEnabled(e.target.checked)}
                className="w-4 h-4 rounded border-outline"
              />
            </label>

            <label className="flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-md text-on-surface">
                  Paying Client Settlement Alerts
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Notify when an onboarding client or closed lead settles payment
                </p>
              </div>
              <input
                type="checkbox"
                checked={dealAlertsEnabled}
                onChange={(e) => setDealAlertsEnabled(e.target.checked)}
                className="w-4 h-4 rounded border-outline"
              />
            </label>
          </div>
        </div>

        <div className="px-6 py-4 bg-surface-subtle border-t border-outline-variant flex items-center justify-end">
          <button
            type="submit"
            className="px-4 py-2 rounded bg-safesync-navy text-on-primary font-label text-label-md hover:bg-primary-container"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {isSuperAdmin && (
        <>
          <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
            <div className="p-6 border-b border-outline-variant flex items-center gap-2">
              <Shield className="w-4 h-4 text-safesync-red" />
              <h3 className="font-headline text-title-md text-on-surface">
                Role Access Policy Summary
              </h3>
            </div>
            <div className="divide-y divide-outline-variant">
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-label text-label-md text-on-surface">Super Admin</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Full access to all pages, Partners &amp; Promos, Staff Management, role assignment, and company targets.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-safesync-red text-on-secondary font-label text-label-sm self-start sm:self-center">
                  Unrestricted
                </span>
              </div>
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-label text-label-md text-on-surface">Operations Manager</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Dashboard, My Targets, Clients, Client Leads, Activities, Partners &amp; Promos, and Team Performance. Staff Management &amp; system settings hidden.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-info-container text-on-info-container font-label text-label-sm self-start sm:self-center">
                  Department Lead
                </span>
              </div>
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-label text-label-md text-on-surface">Sales Rep</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Own Dashboard, My Targets, Clients, Client Leads, and Activities. Team Performance, Partners &amp; Staff Management hidden.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-surface-container text-on-surface font-label text-label-sm self-start sm:self-center">
                  Rep Scoped
                </span>
              </div>
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-label text-label-md text-on-surface">Partner (Non-Employee)</p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Isolated My Tasks &amp; Promo Code view only. Zero access to internal staff, team revenue, or client records.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded bg-warning-container text-on-warning-container font-label text-label-sm self-start sm:self-center">
                  External Promo
                </span>
              </div>
            </div>
          </section>

          <section className="bg-surface border border-outline-variant rounded-md shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-headline text-title-md text-on-surface">
                System Data Management
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Clear local records and restore the initial SafeSync team roles
              </p>
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant bg-surface text-error hover:bg-error-container font-label text-label-md whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear Local Data</span>
            </button>
          </section>
        </>
      )}
    </div>
  );
};
