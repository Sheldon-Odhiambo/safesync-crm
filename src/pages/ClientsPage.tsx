import React, { useMemo, useState } from 'react';
import { Download, Plus, Search, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { ClientStatus } from '../types/crm';
import { exportRowsToCsv, formatKesFull } from '../utils/formatters';

export const ClientsPage: React.FC = () => {
  const { clients, staff, partners, currentUser, currentRole, addClient, updateClientStatus, showToast } =
    useCrm();

  const isRepOnly = currentRole === 'Sales Rep';
  const quotaReps = useMemo(
    () => staff.filter((s) => s.status === 'Active' && s.isQuotaCarrying),
    [staff]
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ClientStatus | ''>('');
  const [repFilter, setRepFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  // Add client form state
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Logistics & Freight');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('+254 712 000 000');
  const [city, setCity] = useState('Nairobi');
  const [monthlyValue, setMonthlyValue] = useState('350000');
  const [status, setStatus] = useState<ClientStatus>('Paying');
  const [repId, setRepId] = useState(
    currentUser.isQuotaCarrying ? currentUser.id : quotaReps[0]?.id ?? currentUser.id
  );
  const [promoCode, setPromoCode] = useState('');

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (isRepOnly && c.repId !== currentUser.id) return false;
      const matchSearch =
        !q ||
        c.companyName.toLowerCase().includes(q) ||
        c.contactName.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q);
      const matchStatus = !statusFilter || c.status === statusFilter;
      const matchRep = isRepOnly || !repFilter || c.repId === repFilter;
      return matchSearch && matchStatus && matchRep;
    });
  }, [clients, isRepOnly, currentUser.id, search, statusFilter, repFilter]);

  const payingTotal = useMemo(
    () =>
      filteredClients
        .filter((c) => c.status === 'Paying')
        .reduce((sum, c) => sum + c.monthlyValue, 0),
    [filteredClients]
  );

  const handleOpenModal = () => {
    setRepId(currentUser.isQuotaCarrying ? currentUser.id : quotaReps[0]?.id ?? currentUser.id);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim()) return;
    addClient({
      companyName: companyName.trim(),
      industry: industry.trim() || 'Enterprise',
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim() || 'accounts@client.co.ke',
      contactPhone: contactPhone.trim() || '+254 700 000 000',
      city: city.trim() || 'Nairobi',
      monthlyValue: Math.max(Number(monthlyValue) || 0, 10000),
      status,
      repId: isRepOnly ? currentUser.id : repId,
      onboardedDate: new Date().toISOString().slice(0, 10),
      promoCode: promoCode.trim() ? promoCode.trim().toUpperCase() : undefined,
    });
    setCompanyName('');
    setContactName('');
    setContactEmail('');
    setPromoCode('');
    setModalOpen(false);
  };

  const handleExport = () => {
    exportRowsToCsv(
      'safesync-clients.csv',
      ['Company', 'Industry', 'Contact', 'Email', 'City', 'Monthly Value (KES)', 'Status', 'Sales Rep', 'Promo Code', 'Date'],
      filteredClients.map((c) => [
        c.companyName,
        c.industry,
        c.contactName,
        c.contactEmail,
        c.city,
        c.monthlyValue,
        c.status,
        staff.find((s) => s.id === c.repId)?.name ?? '',
        c.promoCode ?? '',
        c.onboardedDate,
      ])
    );
    showToast(`Exported ${filteredClients.length} client records.`);
  };

  return (
    <>
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-body text-body-md text-on-surface-variant">
          {isRepOnly
            ? 'Clients you manage or onboarded across paying and pending accounts.'
            : 'Manage paying accounts, onboarding deployments, and non-paying client follow-ups.'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleOpenModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client</span>
          </button>
        </div>
      </div>

      {/* Search & Filters Strip */}
      <section className="bg-surface border border-outline-variant rounded-md p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm min-w-[200px]">
            <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, contact, or city..."
              className="w-full pl-9 pr-3 py-2 rounded border border-outline-variant bg-surface font-body text-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-safesync-navy/20"
            />
          </div>

          <select
            aria-label="Filter by client status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ClientStatus | '')}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-sm text-on-surface"
          >
            <option value="">All Statuses</option>
            <option value="Paying">Paying</option>
            <option value="Onboarding">Onboarding</option>
            <option value="Non-Paying">Non-Paying</option>
          </select>

          {!isRepOnly && (
            <select
              aria-label="Filter by assigned representative"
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

        <div className="flex items-center gap-4 text-body-sm font-body text-on-surface-variant tabular-nums">
          <span>
            <strong className="text-on-surface">{filteredClients.length}</strong> accounts
          </span>
          <span>&bull;</span>
          <span>
            Settled value: <strong className="text-success font-mono">{formatKesFull(payingTotal)}</strong>
          </span>
        </div>
      </section>

      {/* Clients Table */}
      <section className="bg-surface border border-outline-variant rounded-md shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-subtle border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Client Account</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Primary Contact</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Assigned Rep</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Monthly Value
                </th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant">Billing Status</th>
                <th className="px-4 py-3 font-label text-label-md text-on-surface-variant text-right">
                  Update Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center">
                    <p className="font-body text-body-md text-on-surface-variant">
                      {clients.length === 0
                        ? 'No client accounts recorded yet.'
                        : 'No clients match your current filters.'}
                    </p>
                    {clients.length === 0 && (
                      <button
                        type="button"
                        onClick={handleOpenModal}
                        className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded bg-safesync-navy text-on-primary hover:bg-primary-container font-label text-label-md"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add First Client</span>
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => {
                  const rep = staff.find((s) => s.id === client.repId);
                  return (
                    <tr key={client.id} className="hover:bg-surface-subtle">
                      <td className="px-4 py-3.5">
                        <p className="font-body text-body-md font-medium text-on-surface">
                          {client.companyName}
                        </p>
                        <p className="font-body text-body-sm text-on-surface-variant">
                          {client.industry} &bull; {client.city}
                          {client.promoCode ? ` • Promo: ${client.promoCode}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-body text-body-md text-on-surface">{client.contactName}</p>
                        <p className="font-body text-body-sm text-on-surface-variant">{client.contactEmail}</p>
                      </td>
                      <td className="px-4 py-3.5 font-body text-body-md text-on-surface whitespace-nowrap">
                        {rep?.name ?? 'Unassigned'}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-mono-md text-on-surface text-right tabular-nums whitespace-nowrap">
                        {formatKesFull(client.monthlyValue)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full font-label text-label-md ${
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
                        <select
                          aria-label={`Change status for ${client.companyName}`}
                          value={client.status}
                          onChange={(e) =>
                            updateClientStatus(client.id, e.target.value as ClientStatus)
                          }
                          className="rounded border border-outline-variant bg-surface px-2.5 py-1.5 font-body text-body-sm text-on-surface"
                        >
                          <option value="Paying">Paying</option>
                          <option value="Onboarding">Onboarding</option>
                          <option value="Non-Paying">Non-Paying</option>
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

      {/* Add Client Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-safesync-navy/50"
            onClick={() => setModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative bg-surface border border-outline-variant rounded-md shadow-xl w-full max-w-lg z-10 overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
              <h3 className="font-headline text-title-lg text-on-surface">Add New Client Account</h3>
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
                    placeholder="e.g. Rift Logistics Holdings"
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
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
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
                    placeholder="e.g. Samuel Kipchumba"
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="samuel@company.co.ke"
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Monthly Value (KES)
                  </label>
                  <input
                    type="number"
                    min={10000}
                    step={10000}
                    required
                    value={monthlyValue}
                    onChange={(e) => setMonthlyValue(e.target.value)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-mono text-mono-md text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Billing Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ClientStatus)}
                    className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                  >
                    <option value="Paying">Paying</option>
                    <option value="Onboarding">Onboarding</option>
                    <option value="Non-Paying">Non-Paying</option>
                  </select>
                </div>
                {!isRepOnly && (
                  <div>
                    <label className="block font-label text-label-md text-on-surface mb-1">
                      Assigned Sales Representative
                    </label>
                    <select
                      value={repId}
                      onChange={(e) => setRepId(e.target.value)}
                      className="w-full rounded border border-outline-variant px-3 py-2 font-body text-body-sm text-on-surface"
                    >
                      {quotaReps.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.region})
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
                  Save Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
