import {
  Activity,
  Client,
  Partner,
  PartnerTask,
  PortalNotification,
  PortalSettings,
  Prospect,
  StaffMember,
} from '../types/crm';

export const SAFESYNC_LOGO_DARK_URL =
  'https://res.cloudinary.com/di15s67o/image/upload/v1796853852/ss-logo2_rp68bo.png';

export const SAFESYNC_LOGO_LIGHT_URL =
  'https://res.cloudinary.com/di15s67o/image/upload/v1796853852/ss-lg-s_o0xo7m.png';

export const SAFESYNC_LOGO_URL = SAFESYNC_LOGO_DARK_URL;

// Core SafeSync team roster with zeroed targets/history ready for backend sync
export const INITIAL_STAFF: StaffMember[] = [
  {
    id: 'staff-phelix',
    name: 'Phelix Shikanga',
    initials: 'PS',
    email: 'phelix.shikanga@safesync.co.ke',
    roleTitle: 'CEO & Co-Head of Sales',
    region: 'Nairobi HQ',
    role: 'Super Admin',
    isQuotaCarrying: true,
    status: 'Active',
    monthlyTarget: 0,
    novTarget: 0,
    novAchieved: 0,
    novPaying: 0,
    novOthers: 0,
    octTarget: 0,
    octAchieved: 0,
    octPaying: 0,
    octOthers: 0,
  },
  {
    id: 'staff-sheldon',
    name: 'Sheldon Ouma',
    initials: 'SO',
    email: 'sheldon.ouma@safesync.co.ke',
    roleTitle: 'CTO (Sales & Operations)',
    region: 'Nairobi HQ',
    role: 'Super Admin',
    isQuotaCarrying: true,
    status: 'Active',
    monthlyTarget: 0,
    novTarget: 0,
    novAchieved: 0,
    novPaying: 0,
    novOthers: 0,
    octTarget: 0,
    octAchieved: 0,
    octPaying: 0,
    octOthers: 0,
  },
  {
    id: 'staff-sylvia',
    name: 'Sylvia',
    initials: 'SY',
    email: 'sylvia@safesync.co.ke',
    roleTitle: 'Head of Legal & Sales',
    region: 'Nairobi HQ',
    role: 'Operations Manager',
    isQuotaCarrying: true,
    status: 'Active',
    monthlyTarget: 0,
    novTarget: 0,
    novAchieved: 0,
    novPaying: 0,
    novOthers: 0,
    octTarget: 0,
    octAchieved: 0,
    octPaying: 0,
    octOthers: 0,
  },
  {
    id: 'staff-fridah',
    name: 'Fridah Karungari',
    initials: 'FK',
    email: 'fridah.karungari@safesync.co.ke',
    roleTitle: 'Operations Manager',
    region: 'Nairobi HQ',
    role: 'Operations Manager',
    isQuotaCarrying: false,
    status: 'Active',
    monthlyTarget: 0,
    novTarget: 0,
    novAchieved: 0,
    novPaying: 0,
    novOthers: 0,
    octTarget: 0,
    octAchieved: 0,
    octPaying: 0,
    octOthers: 0,
  },
  {
    id: 'staff-victoria',
    name: 'Victoria',
    initials: 'VI',
    email: 'victoria@safesync.co.ke',
    roleTitle: 'Sales Executive',
    region: 'Nairobi',
    role: 'Sales Rep',
    isQuotaCarrying: true,
    status: 'Active',
    monthlyTarget: 0,
    novTarget: 0,
    novAchieved: 0,
    novPaying: 0,
    novOthers: 0,
    octTarget: 0,
    octAchieved: 0,
    octPaying: 0,
    octOthers: 0,
  },
  {
    id: 'staff-ian',
    name: 'Ian Mwangi',
    initials: 'IM',
    email: 'ian.mwangi@safesync.co.ke',
    roleTitle: 'Lead Software Engineer',
    region: 'Nairobi',
    role: 'Super Admin',
    isQuotaCarrying: true,
    status: 'Active',
    monthlyTarget: 0,
    novTarget: 0,
    novAchieved: 0,
    novPaying: 0,
    novOthers: 0,
    octTarget: 0,
    octAchieved: 0,
    octPaying: 0,
    octOthers: 0,
  },
  {
    id: 'staff-monica',
    name: 'Monica',
    initials: 'MO',
    email: 'monica@safesync.co.ke',
    roleTitle: 'Social Media Manager',
    region: 'Nairobi',
    role: 'Sales Rep',
    isQuotaCarrying: true,
    status: 'Active',
    monthlyTarget: 0,
    novTarget: 0,
    novAchieved: 0,
    novPaying: 0,
    novOthers: 0,
    octTarget: 0,
    octAchieved: 0,
    octPaying: 0,
    octOthers: 0,
  },
];

export const INITIAL_PARTNERS: Partner[] = [];

export const INITIAL_PARTNER_TASKS: PartnerTask[] = [];

export const INITIAL_CLIENTS: Client[] = [];

export const INITIAL_PROSPECTS: Prospect[] = [];

export const INITIAL_ACTIVITIES: Activity[] = [];

export const INITIAL_NOTIFICATIONS: PortalNotification[] = [];

export const INITIAL_SETTINGS: PortalSettings = {
  companyName: 'SafeSync Kenya Ltd',
  currencyCode: 'KES',
  betterThresholdPct: 85,
  goodThresholdPct: 50,
  weeklyDigestEnabled: true,
  dealAlertsEnabled: true,
};
