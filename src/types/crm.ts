export type NavPage =
  | 'dashboard'
  | 'my-targets'
  | 'clients'
  | 'prospects'
  | 'activities'
  | 'partners'
  | 'partner-portal'
  | 'team-performance'
  | 'staff-management'
  | 'settings';

export type UserRole = 'Super Admin' | 'Operations Manager' | 'Sales Rep' | 'Partner';

export type ReportingPeriod = 'Dec 2026' | 'Q4 2026' | 'Nov 2026';

export type PerformanceTierKey = 'Better' | 'Good' | 'Worse';

export type PerformanceTierOrUnset = PerformanceTierKey | 'Unset';

export interface StaffMember {
  id: string;
  name: string;
  initials: string;
  email: string;
  roleTitle: string;
  region: string;
  role: UserRole;
  isQuotaCarrying: boolean;
  status: 'Active' | 'Inactive';
  monthlyTarget: number; // KES
  novTarget: number;
  novAchieved: number;
  novPaying: number;
  novOthers: number;
  octTarget: number;
  octAchieved: number;
  octPaying: number;
  octOthers: number;
}

export interface Partner {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  promoCode: string;
  commissionRatePct: number;
  status: 'Active' | 'Inactive';
  managedByStaffId: string;
  joinedDate: string;
}

export type PartnerTaskChannel =
  | 'Social Campaign'
  | 'Field Referral'
  | 'Event Outreach'
  | 'Content Share';

export type PartnerTaskStatus = 'Assigned' | 'In Progress' | 'Completed';

export interface PartnerTask {
  id: string;
  partnerId: string;
  title: string;
  channel: PartnerTaskChannel;
  dueDate: string;
  status: PartnerTaskStatus;
  assignedByStaffId: string;
  notes?: string;
}

export type ClientStatus = 'Paying' | 'Onboarding' | 'Non-Paying';

export interface Client {
  id: string;
  companyName: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  city: string;
  monthlyValue: number; // KES contributed to Dec 2026 attainment when Paying
  status: ClientStatus;
  repId: string;
  onboardedDate: string;
  promoCode?: string;
  notes?: string;
}

export type ProspectStage =
  | 'Lead'
  | 'Qualified'
  | 'Proposal Sent'
  | 'Negotiation'
  | 'Closed Won';

export interface Prospect {
  id: string;
  companyName: string;
  industry: string;
  contactName: string;
  contactEmail: string;
  estimatedValue: number;
  probability: number;
  stage: ProspectStage;
  expectedCloseDate: string;
  repId: string;
  promoCode?: string;
  notes?: string;
}

export type ActivityType =
  | 'Call'
  | 'Client Visit'
  | 'Product Demo'
  | 'Proposal Review'
  | 'Onboarding Check-in';

export type ActivityStatus = 'Scheduled' | 'Completed' | 'Overdue';

export interface Activity {
  id: string;
  title: string;
  type: ActivityType;
  accountName: string;
  repId: string;
  dueDate: string;
  dueTime: string;
  status: ActivityStatus;
  notes?: string;
}

export interface PortalNotification {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  read: boolean;
}

export interface PortalSettings {
  companyName: string;
  currencyCode: string;
  betterThresholdPct: number;
  goodThresholdPct: number;
  weeklyDigestEnabled: boolean;
  dealAlertsEnabled: boolean;
}
