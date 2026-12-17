import React, { useState } from 'react';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { SafeSyncLogo } from '../components/SafeSyncLogo';
import { useCrm } from '../context/CrmContext';

const LOGIN_HERO_IMAGE = '/src/assets/images/safesync_nairobi_login_1797331860624.jpg';

export const LoginPage: React.FC = () => {
  const { staff, partners, loginAs } = useCrm();
  const activeStaff = staff.filter((s) => s.status === 'Active');
  const activePartners = partners.filter((p) => p.status === 'Active');

  const [selectedActorId, setSelectedActorId] = useState(activeStaff[0]?.id ?? 'staff-phelix');
  const [email, setEmail] = useState(activeStaff[0]?.email ?? 'phelix.shikanga@safesync.co.ke');
  const [password, setPassword] = useState('SafeSync2026!');
  const [showPassword, setShowPassword] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleSelectActor = (id: string) => {
    setSelectedActorId(id);
    const foundStaff = staff.find((s) => s.id === id);
    const foundPartner = partners.find((p) => p.id === id);
    if (foundStaff) setEmail(foundStaff.email);
    else if (foundPartner) setEmail(foundPartner.email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAs(selectedActorId);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 items-stretch bg-background">
      {/* Left Visual Column */}
      <div className="lg:col-span-6 relative min-h-[220px] lg:min-h-screen bg-safesync-navy overflow-hidden flex flex-col justify-between">
        {!heroImgFailed ? (
          <img
            src={LOGIN_HERO_IMAGE}
            alt="SafeSync regional operations and commercial hub in Nairobi"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 bg-gradient-to-br from-safesync-navy via-primary-container to-safesync-navy"
            aria-hidden="true"
          />
        )}

        {/* Contrast Scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-safesync-navy/95 via-safesync-navy/55 to-safesync-navy/30"
          aria-hidden="true"
        />

        {/* Top Brand Mark */}
        <div className="relative z-10 p-6 sm:p-10 flex items-center gap-3">
          <SafeSyncLogo variant="dark" className="w-16 h-16" />
          <div>
            <span className="font-headline text-title-lg text-on-primary block leading-none">
              SafeSync
            </span>
            <span className="font-body text-label-sm text-on-primary-container block mt-1">
              Staff &amp; Sales CRM Portal
            </span>
          </div>
        </div>

        {/* Bottom Editorial Copy */}
        <div className="relative z-10 p-6 sm:p-10 max-w-xl hidden lg:block">
          <h1 className="font-headline text-display-lg text-on-primary leading-tight text-balance">
            Driving emergency response adoption across Kenya.
          </h1>
          <p className="font-body text-body-lg text-on-primary-container mt-3">
            Monitor monthly quota attainment, convert client leads, and track paying client onboarding from one workspace.
          </p>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-outline-variant bg-surface flex items-center gap-4">
            <SafeSyncLogo variant="light" className="w-14 h-14" />
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">Sign in to Portal</h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                Select a SafeSync team member or external promo partner profile to sign in.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label
                htmlFor="staff-role-select"
                className="block font-label text-label-md text-on-surface mb-1.5"
              >
                Account &amp; Role
              </label>
              <select
                id="staff-role-select"
                value={selectedActorId}
                onChange={(e) => handleSelectActor(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-safesync-navy/20"
              >
                <optgroup label="Internal SafeSync Team">
                  {activeStaff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.roleTitle} ({s.role})
                    </option>
                  ))}
                </optgroup>
                {activePartners.length > 0 && (
                  <optgroup label="External Promo Partners">
                    {activePartners.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — Partner ({p.promoCode})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="login-email"
                className="block font-label text-label-md text-on-surface mb-1.5"
              >
                Work Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded border border-outline-variant bg-surface px-3 py-2.5 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-safesync-navy/20"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block font-label text-label-md text-on-surface mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface pl-3 pr-10 py-2.5 font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-safesync-navy/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-on-surface-variant hover:text-on-surface"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-lg transition-colors mt-2"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
