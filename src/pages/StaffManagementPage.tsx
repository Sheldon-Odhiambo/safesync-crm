import React, { useState } from 'react';
import { Pencil, Plus, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { StaffMember, UserRole } from '../types/crm';
import { formatKesFull, formatKesMillions } from '../utils/formatters';

const ROLES: UserRole[] = ['Super Admin', 'Operations Manager', 'Sales Rep'];

export const StaffManagementPage: React.FC = () => {
  const { staff, clients, addStaffMember, updateStaffMember } = useCrm();

  const [addOpen, setAddOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<StaffMember | null>(null);

  // Add form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [roleTitle, setRoleTitle] = useState('Sales Rep');
  const [region, setRegion] = useState('Nairobi');
  const [role, setRole] = useState<UserRole>('Sales Rep');
  const [isQuotaCarrying, setIsQuotaCarrying] = useState(true);
  const [monthlyTarget, setMonthlyTarget] = useState('1500000');

  // Edit form state
  const [editRoleTitle, setEditRoleTitle] = useState('');
  const [editRegion, setEditRegion] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('Sales Rep');
  const [editQuotaCarrying, setEditQuotaCarrying] = useState(true);
  const [editTarget, setEditTarget] = useState('');
  const [editStatus, setEditStatus] = useState<'Active' | 'Inactive'>('Active');

  const activeStaff = staff.filter((s) => s.status === 'Active');
  const quotaCarryingActive = activeStaff.filter((s) => s.isQuotaCarrying);
  const totalQuota = quotaCarryingActive.reduce((sum, s) => sum + s.monthlyTarget, 0);
  const regionList = Array.from(new Set(activeStaff.map((s) => s.region).filter(Boolean)));
  const uniqueRegions = regionList.length;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addStaffMember({
      name: name.trim(),
      email: email.trim(),
      roleTitle: roleTitle.trim() || 'Sales Rep',
      region: region.trim() || 'Nairobi',
      role,
      isQuotaCarrying,
      monthlyTarget: isQuotaCarrying ? Math.max(Number(monthlyTarget) || 0, 0) : 0,
    });
    setName('');
    setEmail('');
    setRole('Sales Rep');
    setIsQuotaCarrying(true);
    setAddOpen(false);
  };

  const openEditModal = (member: StaffMember) => {
    setEditingMember(member);
    setEditRoleTitle(member.roleTitle);
    setEditRegion(member.region);
    setEditRole(member.role);
    setEditQuotaCarrying(member.isQuotaCarrying);
    setEditTarget(String(member.monthlyTarget));
    setEditStatus(member.status);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    updateStaffMember(editingMember.id, {
      roleTitle: editRoleTitle.trim() || editingMember.roleTitle,
      region: editRegion.trim() || editingMember.region,
      role: editRole,
      isQuotaCarrying: editQuotaCarrying,
      monthlyTarget: editQuotaCarrying ? Math.max(Number(editTarget) || 0, 0) : 0,
      status: editStatus,
    });
    setEditingMember(null);
  };

  const getRoleBadgeCls = (r: UserRole) => {
    if (r === 'Super Admin') return 'bg-safesync-red text-on-secondary';
    if (r === 'Operations Manager') return 'bg-info-container text-on-info-container';
    return 'bg-surface-container text-on-surface';
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-variant">
          Super Admin control over staff accounts, portal role assignments, and company-wide sales targets.
        </p>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff Account</span>
        </button>
      </div>

      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Active Staff Accounts</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {activeStaff.length}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {quotaCarryingActive.length} quota-carrying reps &bull; {staff.length - activeStaff.length} inactive
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Company Monthly Quota</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {formatKesMillions(totalQuota)}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
            {formatKesFull(totalQuota)} approved target
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-6 shadow-sm">
          <span className="font-label text-label-md text-on-surface-variant">Active Territories</span>
          <p className="font-headline text-display-lg text-on-surface tabular-nums mt-2">
            {uniqueRegions}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant mt-1">
            {regionList.length > 0 ? regionList.join(', ') : 'No territories assigned'}
          </p>
        </article>
      </section>

      {/* Staff Directory Table */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="p-6 border-b border-outline-variant">
          <h2 className="font-headline text-title-lg text-on-surface">Staff &amp; Role Directory</h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Assign Super Admin, Operations Manager, or Sales Rep permissions and approve monthly quotas
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Staff Member</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Portal Role</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Title &amp; Region</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Monthly Target
                </th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Clients
                </th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Status</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {staff.map((member) => {
                const count = clients.filter((c) => c.repId === member.id).length;
                return (
                  <tr key={member.id} className="hover:bg-surface-subtle">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-safesync-navy text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                          {member.initials}
                        </div>
                        <div>
                          <p className="font-body text-body-md font-medium text-on-surface">
                            {member.name}
                          </p>
                          <p className="font-body text-body-sm text-on-surface-variant">{member.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded font-label text-label-sm ${getRoleBadgeCls(member.role)}`}>
                        {member.role}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-body text-body-md text-on-surface">{member.roleTitle}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">{member.region}</p>
                    </td>
                    <td className="px-4 py-4 font-mono text-mono-md text-on-surface text-right tabular-nums whitespace-nowrap">
                      {member.isQuotaCarrying ? formatKesFull(member.monthlyTarget) : 'Non-Quota'}
                    </td>
                    <td className="px-4 py-4 font-mono text-mono-md text-on-surface-variant text-right tabular-nums">
                      {count}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                          member.status === 'Active'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(member)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Add Staff Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-safesync-navy/50"
            onClick={() => setAddOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-surface border border-outline-variant rounded-md shadow-xl w-full max-w-md z-10 overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
              <h3 className="font-headline text-title-lg text-on-surface">Create Staff Account</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Grace Wambua"
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">Work Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="grace.wambua@safesync.co.ke"
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">Portal Role</label>
                <select
                  value={role}
                  onChange={(e) => {
                    const next = e.target.value as UserRole;
                    setRole(next);
                    if (next === 'Super Admin') setIsQuotaCarrying(false);
                  }}
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">Job Title</label>
                  <input
                    type="text"
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">Region</label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 font-body text-body-sm text-on-surface">
                <input
                  type="checkbox"
                  checked={isQuotaCarrying}
                  onChange={(e) => setIsQuotaCarrying(e.target.checked)}
                  className="rounded border-outline"
                />
                <span>Include in monthly sales quota &amp; Team Performance</span>
              </label>
              {isQuotaCarrying && (
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Monthly Target (KES)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    required
                    value={monthlyTarget}
                    onChange={(e) => setMonthlyTarget(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-mono text-mono-md text-on-surface"
                  />
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-safesync-navy text-on-primary font-label text-label-md hover:bg-primary-container"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-safesync-navy/50"
            onClick={() => setEditingMember(null)}
            aria-hidden="true"
          />
          <div className="relative bg-surface border border-outline-variant rounded-md shadow-xl w-full max-w-md z-10 overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
              <h3 className="font-headline text-title-lg text-on-surface">
                Edit {editingMember.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                aria-label="Close modal"
                className="p-1 rounded text-on-surface-variant hover:text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">Portal Role</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">Job Title</label>
                  <input
                    type="text"
                    value={editRoleTitle}
                    onChange={(e) => setEditRoleTitle(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">Region</label>
                  <input
                    type="text"
                    value={editRegion}
                    onChange={(e) => setEditRegion(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 font-body text-body-sm text-on-surface">
                <input
                  type="checkbox"
                  checked={editQuotaCarrying}
                  onChange={(e) => setEditQuotaCarrying(e.target.checked)}
                  className="rounded border-outline"
                />
                <span>Quota-carrying sales role</span>
              </label>
              {editQuotaCarrying && (
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Monthly Target (KES)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    required
                    value={editTarget}
                    onChange={(e) => setEditTarget(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-mono text-mono-md text-on-surface"
                  />
                </div>
              )}
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">Account Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as 'Active' | 'Inactive')}
                  className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-4 py-2 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-md hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-safesync-navy text-on-primary font-label text-label-md hover:bg-primary-container"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
