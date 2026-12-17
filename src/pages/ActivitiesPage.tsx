import React, { useMemo, useState } from 'react';
import { CheckSquare, Plus, Search, Square, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { ActivityStatus, ActivityType } from '../types/crm';

const ACTIVITY_TYPES: ActivityType[] = [
  'Call',
  'Client Visit',
  'Product Demo',
  'Proposal Review',
  'Onboarding Check-in',
];

export const ActivitiesPage: React.FC = () => {
  const { activities, staff, currentUser, currentRole, addActivity, toggleActivityStatus } =
    useCrm();

  const isRepOnly = currentRole === 'Sales Rep';
  const quotaReps = useMemo(
    () => staff.filter((s) => s.status === 'Active' && s.isQuotaCarrying),
    [staff]
  );

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<ActivityType | ''>('');
  const [statusFilter, setStatusFilter] = useState<ActivityStatus | ''>('');
  const [repFilter, setRepFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Add Activity Form
  const [title, setTitle] = useState('');
  const [type, setType] = useState<ActivityType>('Call');
  const [accountName, setAccountName] = useState('');
  const [repId, setRepId] = useState(
    currentUser.isQuotaCarrying ? currentUser.id : quotaReps[0]?.id ?? currentUser.id
  );
  const [dueDate, setDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueTime, setDueTime] = useState('11:00');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((a) => {
      if (isRepOnly && a.repId !== currentUser.id) return false;
      const matchSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.accountName.toLowerCase().includes(q);
      const matchType = !typeFilter || a.type === typeFilter;
      const matchStatus = !statusFilter || a.status === statusFilter;
      const matchRep = isRepOnly || !repFilter || a.repId === repFilter;
      return matchSearch && matchType && matchStatus && matchRep;
    });
  }, [activities, isRepOnly, currentUser.id, search, typeFilter, statusFilter, repFilter]);

  const handleOpenModal = () => {
    setRepId(currentUser.isQuotaCarrying ? currentUser.id : quotaReps[0]?.id ?? currentUser.id);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !accountName.trim()) return;
    addActivity({
      title: title.trim(),
      type,
      accountName: accountName.trim(),
      repId: isRepOnly ? currentUser.id : repId,
      dueDate,
      dueTime,
      status: 'Scheduled',
      notes: notes.trim(),
    });
    setTitle('');
    setAccountName('');
    setNotes('');
    setModalOpen(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-variant">
          {isRepOnly
            ? 'Log your client visits, calls, product demos, and onboarding check-ins.'
            : 'Coordinate client visits, product demos, proposal reviews, and onboarding follow-ups.'}
        </p>
        <button
          type="button"
          onClick={handleOpenModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Log Activity</span>
        </button>
      </div>

      {/* Filter Bar */}
      <section className="bg-surface border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-xs min-w-[180px]">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search activity or account..."
              className="w-full pl-9 pr-3 py-2 rounded border border-outline-variant bg-surface font-body text-body-sm text-on-surface"
            />
          </div>

          <select
            aria-label="Filter by activity type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as ActivityType | '')}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface"
          >
            <option value="">All Types</option>
            {ACTIVITY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by activity status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ActivityStatus | '')}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface"
          >
            <option value="">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Overdue">Overdue</option>
            <option value="Completed">Completed</option>
          </select>

          {!isRepOnly && (
            <select
              aria-label="Filter by rep"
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

        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          Showing <strong className="text-on-surface">{filtered.length}</strong> activities
        </span>
      </section>

      {/* Activities List Table */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant w-10">Done</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Activity</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Type</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Assigned Rep</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Schedule</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center font-body text-body-md text-on-surface-variant">
                    {activities.length === 0
                      ? 'No sales activities logged yet.'
                      : 'No activities match your current filters.'}
                  </td>
                </tr>
              ) : (
                filtered.map((act) => {
                  const rep = staff.find((s) => s.id === act.repId);
                  const isDone = act.status === 'Completed';
                  return (
                    <tr key={act.id} className="hover:bg-surface-subtle">
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            toggleActivityStatus(act.id, isDone ? 'Scheduled' : 'Completed')
                          }
                          aria-label={isDone ? 'Reopen activity' : 'Mark activity complete'}
                          className="p-1 text-on-surface-variant hover:text-on-surface"
                        >
                          {isDone ? (
                            <CheckSquare className="w-4 h-4 text-success" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <p
                          className={`font-body text-body-md font-medium ${
                            isDone ? 'line-through text-on-surface-variant' : 'text-on-surface'
                          }`}
                        >
                          {act.title}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {act.accountName}
                          {act.notes ? ` • ${act.notes}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-sm text-on-surface whitespace-nowrap">
                        {act.type}
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-md text-on-surface whitespace-nowrap">
                        {rep?.name ?? 'Rep'}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface-variant tabular-nums whitespace-nowrap">
                        {act.dueDate} {act.dueTime}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                            act.status === 'Completed'
                              ? 'bg-success-container text-on-success-container'
                              : act.status === 'Overdue'
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-info-container text-on-info-container'
                          }`}
                        >
                          {act.status}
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

      {/* Log Activity Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-safesync-navy/50"
            onClick={() => setModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-surface border border-outline-variant rounded-md shadow-xl w-full max-w-lg z-10 overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
              <h3 className="font-headline text-title-lg text-on-surface">Log Sales Activity</h3>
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
                    Activity Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Executive onboarding review"
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Activity Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ActivityType)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  >
                    {ACTIVITY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Client or Lead Name
                  </label>
                  <input
                    type="text"
                    required
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    placeholder="e.g. KCB Corporate Treasury"
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Time
                  </label>
                  <input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                {!isRepOnly && (
                  <div className="sm:col-span-2">
                    <label className="block font-label text-label-md text-on-surface mb-1">
                      Assigned Representative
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
                <div className="sm:col-span-2">
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Notes
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Agenda or outcome details..."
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
                  Save Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
