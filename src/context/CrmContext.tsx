import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CrmSnapshot, localCrmApi } from '../services/crmApi';
import {
  Activity,
  ActivityStatus,
  Client,
  ClientStatus,
  NavPage,
  Partner,
  PartnerTask,
  PartnerTaskStatus,
  PerformanceTierOrUnset,
  PortalNotification,
  PortalSettings,
  Prospect,
  ProspectStage,
  ReportingPeriod,
  StaffMember,
  UserRole,
} from '../types/crm';

export const ROLE_ALLOWED_PAGES: Record<UserRole, NavPage[]> = {
  'Super Admin': [
    'dashboard',
    'my-targets',
    'clients',
    'prospects',
    'activities',
    'partners',
    'team-performance',
    'staff-management',
    'settings',
  ],
  'Operations Manager': [
    'dashboard',
    'my-targets',
    'clients',
    'prospects',
    'activities',
    'partners',
    'team-performance',
    'settings',
  ],
  'Sales Rep': [
    'dashboard',
    'my-targets',
    'clients',
    'prospects',
    'activities',
    'settings',
  ],
  Partner: ['partner-portal', 'settings'],
};

export interface ComputedRepPerformance {
  staff: StaffMember;
  target: number;
  achieved: number;
  paying: number;
  others: number;
  pct: number;
  tier: PerformanceTierOrUnset;
}

export interface ActivePortalUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  roleTitle: string;
  region: string;
  role: UserRole;
  isQuotaCarrying: boolean;
  monthlyTarget: number;
  promoCode?: string;
}

interface CrmContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  canAccessPage: (page: NavPage, role?: UserRole) => boolean;
  isLoggedOut: boolean;
  logout: () => void;
  loginAs: (actorId: string) => void;
  switchRolePreview: (role: UserRole) => void;
  currentUser: ActivePortalUser;
  currentRole: UserRole;
  currentPartner: Partner | null;
  staff: StaffMember[];
  partners: Partner[];
  partnerTasks: PartnerTask[];
  clients: Client[];
  prospects: Prospect[];
  activities: Activity[];
  notifications: PortalNotification[];
  settings: PortalSettings;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  dismissToast: () => void;
  getPerformanceForPeriod: (period: ReportingPeriod) => {
    rows: ComputedRepPerformance[];
    totalTarget: number;
    totalAchieved: number;
    overallPct: number;
    totalPaying: number;
    totalOthers: number;
    betterCount: number;
    goodCount: number;
    worseCount: number;
  };
  getTierInfo: (
    pct: number,
    hasTarget?: boolean
  ) => {
    key: PerformanceTierOrUnset;
    label: string;
    badgeCls: string;
    barCls: string;
  };
  addClient: (input: Omit<Client, 'id'>) => void;
  updateClientStatus: (clientId: string, status: ClientStatus) => void;
  addProspect: (input: Omit<Prospect, 'id'>) => void;
  advanceProspectStage: (prospectId: string, stage: ProspectStage) => void;
  convertProspectToClient: (prospectId: string) => void;
  addActivity: (input: Omit<Activity, 'id'>) => void;
  toggleActivityStatus: (activityId: string, status: ActivityStatus) => void;
  addStaffMember: (
    input: Pick<
      StaffMember,
      'name' | 'email' | 'roleTitle' | 'region' | 'monthlyTarget' | 'role' | 'isQuotaCarrying'
    >
  ) => void;
  updateStaffMember: (
    staffId: string,
    updates: Partial<
      Pick<StaffMember, 'roleTitle' | 'region' | 'monthlyTarget' | 'status' | 'role' | 'isQuotaCarrying'>
    >
  ) => void;
  addPartner: (
    input: Pick<Partner, 'name' | 'email' | 'phone' | 'promoCode' | 'commissionRatePct' | 'managedByStaffId'>
  ) => void;
  togglePartnerStatus: (partnerId: string, status: 'Active' | 'Inactive') => void;
  addPartnerTask: (
    input: Pick<PartnerTask, 'partnerId' | 'title' | 'channel' | 'dueDate' | 'notes'>
  ) => void;
  updatePartnerTaskStatus: (taskId: string, status: PartnerTaskStatus) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (updates: Partial<PortalSettings>) => void;
  resetDemoData: () => void;
}

const CrmContext = createContext<CrmContextValue | null>(null);

const PREVIEW_PARTNER_PLACEHOLDER: Partner = {
  id: 'partner-preview',
  name: 'External Partner (Preview)',
  initials: 'PT',
  email: 'partner@safesync.co.ke',
  phone: '',
  promoCode: 'PENDING-CODE',
  commissionRatePct: 0,
  status: 'Active',
  managedByStaffId: 'staff-monica',
  joinedDate: '',
};

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CrmSnapshot>(() => localCrmApi.loadSnapshot());
  const [activePage, setActivePageState] = useState<NavPage>('dashboard');
  const [partnerPreviewMode, setPartnerPreviewMode] = useState(false);
  const [isLoggedOut, setIsLoggedOut] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localCrmApi.saveSnapshot(state);
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const currentPartner = useMemo(() => {
    const matched = state.partners.find((p) => p.id === state.currentActorId) ?? null;
    if (matched) return matched;
    if (partnerPreviewMode) {
      return state.partners[0] ?? PREVIEW_PARTNER_PLACEHOLDER;
    }
    return null;
  }, [state.partners, state.currentActorId, partnerPreviewMode]);

  const currentUser: ActivePortalUser = useMemo(() => {
    if (currentPartner) {
      return {
        id: currentPartner.id,
        name: currentPartner.name,
        initials: currentPartner.initials,
        email: currentPartner.email,
        roleTitle: 'External Promo Partner',
        region: `Code: ${currentPartner.promoCode}`,
        role: 'Partner',
        isQuotaCarrying: false,
        monthlyTarget: 0,
        promoCode: currentPartner.promoCode,
      };
    }

    const foundStaff =
      state.staff.find((s) => s.id === state.currentActorId) ?? state.staff[0];
    return {
      id: foundStaff.id,
      name: foundStaff.name,
      initials: foundStaff.initials,
      email: foundStaff.email,
      roleTitle: foundStaff.roleTitle,
      region: foundStaff.region,
      role: foundStaff.role,
      isQuotaCarrying: foundStaff.isQuotaCarrying,
      monthlyTarget: foundStaff.monthlyTarget,
    };
  }, [state.staff, state.currentActorId, currentPartner]);

  const currentRole: UserRole = currentUser.role;

  const canAccessPage = (page: NavPage, role: UserRole = currentRole) => {
    return ROLE_ALLOWED_PAGES[role].includes(page);
  };

  const defaultHomePage = (role: UserRole): NavPage =>
    role === 'Partner' ? 'partner-portal' : 'dashboard';

  const setActivePage = (page: NavPage) => {
    if (!canAccessPage(page, currentRole)) {
      showToast(`${currentRole} role does not have access to that page.`);
      setActivePageState(defaultHomePage(currentRole));
      return;
    }
    setActivePageState(page);
  };

  useEffect(() => {
    if (!ROLE_ALLOWED_PAGES[currentRole].includes(activePage)) {
      setActivePageState(defaultHomePage(currentRole));
    }
  }, [currentRole, activePage]);

  const switchRolePreview = (role: UserRole) => {
    if (role === 'Partner') {
      const partner = state.partners.find((p) => p.status === 'Active') ?? state.partners[0];
      if (!partner) {
        setPartnerPreviewMode(true);
        setActivePageState('partner-portal');
        showToast('Previewing Partner portal (no external partners added yet).');
        return;
      }
      setPartnerPreviewMode(false);
      setState((prev) => ({ ...prev, currentActorId: partner.id }));
      setActivePageState('partner-portal');
      showToast(`Previewing portal as Partner (${partner.name} · ${partner.promoCode}).`);
      return;
    }

    setPartnerPreviewMode(false);
    const candidate =
      state.staff.find((s) => s.status === 'Active' && s.role === role) ??
      state.staff.find((s) => s.role === role);

    if (!candidate) {
      showToast(`No active ${role} account found.`);
      return;
    }

    setState((prev) => ({ ...prev, currentActorId: candidate.id }));
    if (!ROLE_ALLOWED_PAGES[role].includes(activePage)) {
      setActivePageState(defaultHomePage(role));
    }
    showToast(`Previewing portal as ${role} (${candidate.name}).`);
  };

  const getTierInfo = (pct: number, hasTarget: boolean = true) => {
    if (!hasTarget) {
      return {
        key: 'Unset' as PerformanceTierOrUnset,
        label: 'No Target Set',
        badgeCls: 'bg-surface-container text-on-surface-variant',
        barCls: 'bg-outline-variant',
      };
    }
    if (pct >= state.settings.betterThresholdPct) {
      return {
        key: 'Better' as PerformanceTierOrUnset,
        label: `${state.settings.betterThresholdPct}%+ Better`,
        badgeCls: 'bg-success-container text-on-success-container',
        barCls: 'bg-success',
      };
    }
    if (pct >= state.settings.goodThresholdPct) {
      return {
        key: 'Good' as PerformanceTierOrUnset,
        label: `${state.settings.goodThresholdPct}% Good`,
        badgeCls: 'bg-warning-container text-on-warning-container',
        barCls: 'bg-warning',
      };
    }
    return {
      key: 'Worse' as PerformanceTierOrUnset,
      label: '20% Worse',
      badgeCls: 'bg-error-container text-on-error-container',
      barCls: 'bg-safesync-red',
    };
  };

  const getPerformanceForPeriod = (period: ReportingPeriod) => {
    const activeQuotaReps = state.staff.filter(
      (s) => s.status === 'Active' && s.isQuotaCarrying
    );

    const rows: ComputedRepPerformance[] = activeQuotaReps.map((member) => {
      const repClients = state.clients.filter((c) => c.repId === member.id);
      const decPayingClients = repClients.filter((c) => c.status === 'Paying');
      const decOtherClients = repClients.filter((c) => c.status !== 'Paying');
      const decAchieved = decPayingClients.reduce((sum, c) => sum + c.monthlyValue, 0);
      const decPaying = decPayingClients.length;
      const decOthers = decOtherClients.length;

      if (period === 'Dec 2026') {
        const hasTarget = member.monthlyTarget > 0;
        const pct = hasTarget ? Math.round((decAchieved / member.monthlyTarget) * 100) : 0;
        return {
          staff: member,
          target: member.monthlyTarget,
          achieved: decAchieved,
          paying: decPaying,
          others: decOthers,
          pct,
          tier: getTierInfo(pct, hasTarget).key,
        };
      }

      if (period === 'Nov 2026') {
        const hasTarget = member.novTarget > 0;
        const pct = hasTarget ? Math.round((member.novAchieved / member.novTarget) * 100) : 0;
        return {
          staff: member,
          target: member.novTarget,
          achieved: member.novAchieved,
          paying: member.novPaying,
          others: member.novOthers,
          pct,
          tier: getTierInfo(pct, hasTarget).key,
        };
      }

      const target = member.octTarget + member.novTarget + member.monthlyTarget;
      const achieved = member.octAchieved + member.novAchieved + decAchieved;
      const paying = member.octPaying + member.novPaying + decPaying;
      const others = member.octOthers + member.novOthers + decOthers;
      const hasTarget = target > 0;
      const pct = hasTarget ? Math.round((achieved / target) * 100) : 0;
      return {
        staff: member,
        target,
        achieved,
        paying,
        others,
        pct,
        tier: getTierInfo(pct, hasTarget).key,
      };
    });

    const totalTarget = rows.reduce((sum, r) => sum + r.target, 0);
    const totalAchieved = rows.reduce((sum, r) => sum + r.achieved, 0);
    const overallPct = totalTarget > 0 ? Math.round((totalAchieved / totalTarget) * 100) : 0;
    const totalPaying = rows.reduce((sum, r) => sum + r.paying, 0);
    const totalOthers = rows.reduce((sum, r) => sum + r.others, 0);
    const betterCount = rows.filter((r) => r.tier === 'Better').length;
    const goodCount = rows.filter((r) => r.tier === 'Good').length;
    const worseCount = rows.filter((r) => r.tier === 'Worse').length;

    return {
      rows,
      totalTarget,
      totalAchieved,
      overallPct,
      totalPaying,
      totalOthers,
      betterCount,
      goodCount,
      worseCount,
    };
  };

  const addClient = (input: Omit<Client, 'id'>) => {
    const newClient: Client = { ...input, id: `cl-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      clients: [newClient, ...prev.clients],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: `New ${input.status} Client Added`,
          detail: `${input.companyName} (${new Intl.NumberFormat('en-KE').format(input.monthlyValue)} KES) assigned to ${
            prev.staff.find((s) => s.id === input.repId)?.name ?? 'Sales Rep'
          }${input.promoCode ? ` via ${input.promoCode}` : ''}.`,
          timestamp: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    showToast(`Added ${input.companyName} to Clients.`);
  };

  const updateClientStatus = (clientId: string, status: ClientStatus) => {
    let updatedName = '';
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id === clientId) {
          updatedName = c.companyName;
          return { ...c, status };
        }
        return c;
      }),
    }));
    showToast(`${updatedName || 'Client'} marked as ${status}.`);
  };

  const addProspect = (input: Omit<Prospect, 'id'>) => {
    const newProspect: Prospect = { ...input, id: `pr-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      prospects: [newProspect, ...prev.prospects],
    }));
    showToast(`Added ${input.companyName} to Client Leads pipeline.`);
  };

  const advanceProspectStage = (prospectId: string, stage: ProspectStage) => {
    const probabilityByStage: Record<ProspectStage, number> = {
      Lead: 25,
      Qualified: 45,
      'Proposal Sent': 65,
      Negotiation: 80,
      'Closed Won': 100,
    };
    setState((prev) => ({
      ...prev,
      prospects: prev.prospects.map((p) =>
        p.id === prospectId ? { ...p, stage, probability: probabilityByStage[stage] } : p
      ),
    }));
    showToast(`Client lead moved to ${stage}.`);
  };

  const convertProspectToClient = (prospectId: string) => {
    const prospect = state.prospects.find((p) => p.id === prospectId);
    if (!prospect) return;
    const todayIso = new Date().toISOString().slice(0, 10);
    const newClient: Client = {
      id: `cl-${Date.now()}`,
      companyName: prospect.companyName,
      industry: prospect.industry,
      contactName: prospect.contactName,
      contactEmail: prospect.contactEmail,
      contactPhone: '+254 700 000 000',
      city: state.staff.find((s) => s.id === prospect.repId)?.region ?? 'Nairobi',
      monthlyValue: prospect.estimatedValue,
      status: 'Paying',
      repId: prospect.repId,
      onboardedDate: todayIso,
      promoCode: prospect.promoCode,
      notes: prospect.notes,
    };

    setState((prev) => ({
      ...prev,
      prospects: prev.prospects.filter((p) => p.id !== prospectId),
      clients: [newClient, ...prev.clients],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          title: 'Client Lead Converted to Paying Client',
          detail: `${prospect.companyName} closed for KES ${new Intl.NumberFormat('en-KE').format(
            prospect.estimatedValue
          )}${prospect.promoCode ? ` (Promo: ${prospect.promoCode})` : ''}.`,
          timestamp: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    showToast(`${prospect.companyName} converted to Paying Client.`);
  };

  const addActivity = (input: Omit<Activity, 'id'>) => {
    const newActivity: Activity = { ...input, id: `act-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      activities: [newActivity, ...prev.activities],
    }));
    showToast(`Logged "${input.title}".`);
  };

  const toggleActivityStatus = (activityId: string, status: ActivityStatus) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => (a.id === activityId ? { ...a, status } : a)),
    }));
    showToast(`Activity marked ${status}.`);
  };

  const addStaffMember = (
    input: Pick<
      StaffMember,
      'name' | 'email' | 'roleTitle' | 'region' | 'monthlyTarget' | 'role' | 'isQuotaCarrying'
    >
  ) => {
    if (currentRole !== 'Super Admin') {
      showToast('Only Super Admin can create staff accounts.');
      return;
    }
    const parts = input.name.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    const newMember: StaffMember = {
      id: `staff-${Date.now()}`,
      name: input.name.trim(),
      initials: initials || 'SS',
      email: input.email.trim(),
      roleTitle: input.roleTitle.trim(),
      region: input.region.trim(),
      role: input.role,
      isQuotaCarrying: input.isQuotaCarrying,
      status: 'Active',
      monthlyTarget: input.isQuotaCarrying ? input.monthlyTarget : 0,
      novTarget: 0,
      novAchieved: 0,
      novPaying: 0,
      novOthers: 0,
      octTarget: 0,
      octAchieved: 0,
      octPaying: 0,
      octOthers: 0,
    };
    setState((prev) => ({
      ...prev,
      staff: [...prev.staff, newMember],
    }));
    showToast(`Added ${newMember.name} (${newMember.role}).`);
  };

  const updateStaffMember = (
    staffId: string,
    updates: Partial<
      Pick<StaffMember, 'roleTitle' | 'region' | 'monthlyTarget' | 'status' | 'role' | 'isQuotaCarrying'>
    >
  ) => {
    if (currentRole !== 'Super Admin') {
      showToast('Only Super Admin can modify staff accounts or company targets.');
      return;
    }
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, ...updates } : s)),
    }));
    showToast('Staff record updated.');
  };

  const addPartner = (
    input: Pick<Partner, 'name' | 'email' | 'phone' | 'promoCode' | 'commissionRatePct' | 'managedByStaffId'>
  ) => {
    if (currentRole !== 'Super Admin' && currentRole !== 'Operations Manager') {
      showToast('Only Managers or Super Admin can add external partners.');
      return;
    }
    const parts = input.name.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    const normalizedCode = input.promoCode.trim().toUpperCase().replace(/\s+/g, '');
    const todayIso = new Date().toISOString().slice(0, 10);
    const newPartner: Partner = {
      id: `partner-${Date.now()}`,
      name: input.name.trim(),
      initials: initials || 'PT',
      email: input.email.trim(),
      phone: input.phone.trim() || '+254 700 000 000',
      promoCode: normalizedCode,
      commissionRatePct: input.commissionRatePct,
      status: 'Active',
      managedByStaffId: input.managedByStaffId,
      joinedDate: todayIso,
    };
    setState((prev) => ({
      ...prev,
      partners: [newPartner, ...prev.partners],
    }));
    showToast(`Added partner ${newPartner.name} (${newPartner.promoCode}).`);
  };

  const togglePartnerStatus = (partnerId: string, status: 'Active' | 'Inactive') => {
    if (currentRole !== 'Super Admin' && currentRole !== 'Operations Manager') return;
    setState((prev) => ({
      ...prev,
      partners: prev.partners.map((p) => (p.id === partnerId ? { ...p, status } : p)),
    }));
    showToast(`Partner status set to ${status}.`);
  };

  const addPartnerTask = (
    input: Pick<PartnerTask, 'partnerId' | 'title' | 'channel' | 'dueDate' | 'notes'>
  ) => {
    if (currentRole !== 'Super Admin' && currentRole !== 'Operations Manager') return;
    const newTask: PartnerTask = {
      id: `pt-${Date.now()}`,
      partnerId: input.partnerId,
      title: input.title.trim(),
      channel: input.channel,
      dueDate: input.dueDate,
      status: 'Assigned',
      assignedByStaffId: currentUser.id,
      notes: input.notes?.trim(),
    };
    setState((prev) => ({
      ...prev,
      partnerTasks: [newTask, ...prev.partnerTasks],
    }));
    showToast(`Assigned task to partner.`);
  };

  const updatePartnerTaskStatus = (taskId: string, status: PartnerTaskStatus) => {
    setState((prev) => ({
      ...prev,
      partnerTasks: prev.partnerTasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    }));
    showToast(`Partner task marked ${status}.`);
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateSettings = (updates: Partial<PortalSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
    showToast('Settings saved.');
  };

  const resetDemoData = () => {
    if (currentRole !== 'Super Admin') {
      showToast('Only Super Admin can reset system data.');
      return;
    }
    setPartnerPreviewMode(false);
    const fresh = localCrmApi.resetSnapshot();
    setState(fresh);
    showToast('Cleared workspace records and restored initial SafeSync team roles.');
  };

  const logout = () => {
    setPartnerPreviewMode(false);
    setIsLoggedOut(true);
  };

  const loginAs = (actorId: string) => {
    setPartnerPreviewMode(false);
    const foundStaff = state.staff.find((s) => s.id === actorId);
    const foundPartner = state.partners.find((p) => p.id === actorId);
    const targetRole: UserRole = foundPartner
      ? 'Partner'
      : foundStaff?.role ?? 'Sales Rep';

    setState((prev) => ({ ...prev, currentActorId: actorId }));
    setIsLoggedOut(false);

    if (!ROLE_ALLOWED_PAGES[targetRole].includes(activePage)) {
      setActivePageState(defaultHomePage(targetRole));
    }
    const displayName = foundPartner?.name ?? foundStaff?.name ?? 'User';
    showToast(`Signed in as ${displayName} (${targetRole}).`);
  };

  return (
    <CrmContext.Provider
      value={{
        activePage,
        setActivePage,
        canAccessPage,
        isLoggedOut,
        logout,
        loginAs,
        switchRolePreview,
        currentUser,
        currentRole,
        currentPartner,
        staff: state.staff,
        partners: state.partners,
        partnerTasks: state.partnerTasks,
        clients: state.clients,
        prospects: state.prospects,
        activities: state.activities,
        notifications: state.notifications,
        settings: state.settings,
        toastMessage,
        showToast,
        dismissToast: () => setToastMessage(null),
        getPerformanceForPeriod,
        getTierInfo,
        addClient,
        updateClientStatus,
        addProspect,
        advanceProspectStage,
        convertProspectToClient,
        addActivity,
        toggleActivityStatus,
        addStaffMember,
        updateStaffMember,
        addPartner,
        togglePartnerStatus,
        addPartnerTask,
        updatePartnerTaskStatus,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export function useCrm() {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside CrmProvider');
  return ctx;
}
