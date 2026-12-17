import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarCheck,
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Target,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { NavPage } from '../types/crm';
import { SafeSyncLogo } from './SafeSyncLogo';

interface NavItemConfig {
  id: NavPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'my-targets', label: 'My Targets', icon: Target },
  { id: 'clients', label: 'Clients', icon: Building2 },
  { id: 'prospects', label: 'Client Leads', icon: Briefcase },
  { id: 'activities', label: 'Activities', icon: CalendarCheck },
  { id: 'partners', label: 'Partners & Promos', icon: Ticket },
  { id: 'partner-portal', label: 'My Tasks & Promo', icon: Ticket },
  { id: 'team-performance', label: 'Team Performance', icon: BarChart3 },
  { id: 'staff-management', label: 'Staff Management', icon: Users, badge: 'Admin' },
];

const PAGE_TITLES: Record<NavPage, string> = {
  dashboard: 'Dashboard',
  'my-targets': 'My Targets',
  clients: 'Clients',
  prospects: 'Client Leads',
  activities: 'Activities',
  partners: 'Partners & Promo Codes',
  'partner-portal': 'My Tasks & Promo Code',
  'team-performance': 'Team Performance',
  'staff-management': 'Staff Management',
  settings: 'Settings',
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    setActivePage,
    canAccessPage,
    currentUser,
    currentRole,
    notifications,
    markAllNotificationsRead,
    toastMessage,
    dismissToast,
    logout,
  } = useCrm();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const visibleNavItems = NAV_ITEMS.filter((item) => canAccessPage(item.id));
  const visibleNotifications =
    currentRole === 'Partner'
      ? []
      : currentRole === 'Sales Rep'
      ? notifications.filter((n) => !n.title.includes('December Quota Pace'))
      : notifications;
  const unreadCount = visibleNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [notifOpen]);

  const handleNavSelect = (id: NavPage) => {
    setActivePage(id);
    setMobileMenuOpen(false);
  };

  const sidebarContent = (
    <>
      <div>
        <div className="h-20 px-6 flex items-center justify-between border-b border-primary-container">
          <div className="flex items-center gap-3 min-w-0">
            <SafeSyncLogo variant="dark" className="w-14 h-14" />
            <div className="min-w-0">
              <span className="font-headline text-title-lg text-on-primary block leading-none whitespace-nowrap">
                SafeSync
              </span>
              <span className="font-body text-label-sm text-on-primary-container block mt-0.5 whitespace-nowrap">
                Sales &amp; CRM Portal
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded text-on-primary-container hover:bg-primary-container hover:text-on-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="p-4 flex flex-col gap-1">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-left transition-colors duration-120 whitespace-nowrap ${
                  isActive
                    ? 'bg-primary-container text-on-primary font-label text-label-lg'
                    : 'text-on-primary-container hover:bg-primary-container hover:text-on-primary font-body text-body-md'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="px-1.5 py-0.5 rounded bg-safesync-red text-on-secondary font-label text-label-sm shrink-0">
                    {item.badge}
                  </span>
                ) : isActive ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-safesync-red shrink-0" />
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col">
        <div className="p-4 border-t border-primary-container flex flex-col gap-1">
          <button
            type="button"
            onClick={() => handleNavSelect('settings')}
            aria-current={activePage === 'settings' ? 'page' : undefined}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded text-left transition-colors duration-120 whitespace-nowrap ${
              activePage === 'settings'
                ? 'bg-primary-container text-on-primary font-label text-label-lg'
                : 'text-on-primary-container hover:bg-primary-container hover:text-on-primary font-body text-body-md'
            }`}
          >
            <span className="flex items-center gap-3">
              <Settings className="w-4 h-4 shrink-0" />
              <span>{currentRole === 'Super Admin' ? 'System Settings' : 'Preferences'}</span>
            </span>
            {activePage === 'settings' && (
              <span className="w-1.5 h-1.5 rounded-full bg-safesync-red shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-on-primary-container hover:bg-primary-container hover:text-on-primary font-body text-body-md transition-colors duration-120 text-left whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-background text-on-surface">
      {/* Desktop Persistent Left Sidebar */}
      <aside className="w-64 shrink-0 bg-safesync-navy text-on-primary min-h-screen hidden lg:flex flex-col justify-between sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-safesync-navy/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[85vw] bg-safesync-navy text-on-primary min-h-screen flex flex-col justify-between z-50 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface border-b border-outline-variant px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant text-on-surface hover:bg-surface-subtle shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-headline text-headline-md text-on-surface truncate">
              {activePage === 'settings' && currentRole !== 'Super Admin'
                ? 'Preferences'
                : PAGE_TITLES[activePage]}
            </h1>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative inline-flex items-center justify-center w-9 h-9 rounded border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-safesync-red" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface border border-outline-variant rounded-md shadow-lg z-30 overflow-hidden">
                  <div className="px-4 py-3 border-b border-outline-variant flex items-center justify-between bg-surface-subtle">
                    <span className="font-label text-label-md text-on-surface">
                      Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="font-label text-label-sm text-info hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-outline-variant">
                    {visibleNotifications.length === 0 ? (
                      <p className="p-4 text-center font-body text-body-sm text-on-surface-variant">
                        No notifications yet.
                      </p>
                    ) : (
                      visibleNotifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-4 transition-colors ${
                            n.read ? 'bg-surface' : 'bg-surface-subtle'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-label text-label-md text-on-surface">{n.title}</p>
                            <span className="font-body text-label-sm text-on-surface-variant whitespace-nowrap">
                              {n.timestamp}
                            </span>
                          </div>
                          <p className="font-body text-body-sm text-on-surface-variant mt-1">
                            {n.detail}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <button
              type="button"
              onClick={() =>
                handleNavSelect(currentRole === 'Partner' ? 'partner-portal' : 'my-targets')
              }
              className="flex items-center gap-3 pl-4 border-l border-outline-variant text-left hover:opacity-85 transition-opacity"
            >
              <div className="w-9 h-9 rounded-full bg-safesync-navy text-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                {currentUser.initials}
              </div>
              <div className="hidden sm:block">
                <p className="font-label text-label-md text-on-surface leading-tight whitespace-nowrap">
                  {currentUser.name}
                </p>
                <p className="font-body text-body-sm text-on-surface-variant leading-tight whitespace-nowrap">
                  {currentUser.roleTitle} &bull; {currentUser.region}
                </p>
              </div>
            </button>
          </div>
        </header>

        <main className="p-6 flex flex-col gap-6">{children}</main>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-safesync-navy text-on-primary px-4 py-3 rounded shadow-lg flex items-center gap-2.5 max-w-md"
        >
          <CheckCircle2 className="w-4 h-4 text-safesync-red shrink-0" />
          <span className="font-body text-body-sm">{toastMessage}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="ml-2 text-on-primary-container hover:text-on-primary"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
