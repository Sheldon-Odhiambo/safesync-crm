import {
  INITIAL_ACTIVITIES,
  INITIAL_CLIENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTNERS,
  INITIAL_PARTNER_TASKS,
  INITIAL_PROSPECTS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
} from '../data/seedData';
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

export const STORAGE_KEY = 'safesync_crm_portal_v5';

export interface CrmSnapshot {
  staff: StaffMember[];
  partners: Partner[];
  partnerTasks: PartnerTask[];
  clients: Client[];
  prospects: Prospect[];
  activities: Activity[];
  notifications: PortalNotification[];
  settings: PortalSettings;
  currentActorId: string;
}

/**
 * Backend integration boundary.
 * Replace `localCrmApi` with REST/GraphQL/DB calls once backend endpoints are ready.
 */
export interface CrmApiClient {
  loadSnapshot: () => CrmSnapshot;
  saveSnapshot: (snapshot: CrmSnapshot) => void;
  resetSnapshot: () => CrmSnapshot;
}

export function createInitialSnapshot(): CrmSnapshot {
  return {
    staff: INITIAL_STAFF,
    partners: INITIAL_PARTNERS,
    partnerTasks: INITIAL_PARTNER_TASKS,
    clients: INITIAL_CLIENTS,
    prospects: INITIAL_PROSPECTS,
    activities: INITIAL_ACTIVITIES,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
    currentActorId: INITIAL_STAFF[0]?.id ?? 'staff-phelix',
  };
}

export const localCrmApi: CrmApiClient = {
  loadSnapshot(): CrmSnapshot {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CrmSnapshot>;
        if (
          Array.isArray(parsed.staff) &&
          parsed.staff.length > 0 &&
          Array.isArray(parsed.partners) &&
          Array.isArray(parsed.clients) &&
          Array.isArray(parsed.prospects) &&
          Array.isArray(parsed.activities)
        ) {
          return {
            staff: parsed.staff,
            partners: parsed.partners,
            partnerTasks: Array.isArray(parsed.partnerTasks) ? parsed.partnerTasks : [],
            clients: parsed.clients,
            prospects: parsed.prospects,
            activities: parsed.activities,
            notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
            settings: parsed.settings ?? INITIAL_SETTINGS,
            currentActorId: parsed.currentActorId ?? INITIAL_STAFF[0]?.id ?? 'staff-phelix',
          };
        }
      }
    } catch {
      // Fallback to clean initial state if localStorage is unavailable or corrupted
    }
    return createInitialSnapshot();
  },

  saveSnapshot(snapshot: CrmSnapshot): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota errors
    }
  },

  resetSnapshot(): CrmSnapshot {
    const fresh = createInitialSnapshot();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage quota errors
    }
    return fresh;
  },
};
