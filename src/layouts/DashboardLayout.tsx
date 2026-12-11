import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Compass,
  FileCheck2,
  History,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Moon,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Truck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { UserRole } from '@/types';
import { cn } from '@/utils/cn';

interface NavItem {
  label: string;
  to: string;
  icon: React.ElementType;
  end?: boolean;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  provider: [
    { label: 'Overview', to: '/provider', icon: LayoutDashboard, end: true },
    { label: 'My Food Listings', to: '/provider/listings', icon: Package },
    { label: 'Create New Listing', to: '/provider/create', icon: PlusCircle },
    { label: 'Reservations', to: '/provider/reservations', icon: ClipboardList },
    { label: 'Pickup Management', to: '/provider/pickups', icon: Truck },
    { label: 'Donation History', to: '/provider/history', icon: History },
    { label: 'Analytics', to: '/provider/analytics', icon: BarChart3 },
    { label: 'Notifications', to: '/provider/notifications', icon: Bell },
    { label: 'Organisation Profile', to: '/provider/profile', icon: Building2 },
    { label: 'Settings', to: '/provider/settings', icon: Settings },
  ],
  ngo: [
    { label: 'Overview', to: '/ngo', icon: LayoutDashboard, end: true },
    { label: 'Discover Food', to: '/ngo/discover', icon: Compass },
    { label: 'Nearby Map', to: '/ngo/map', icon: Map },
    { label: 'My Reservations', to: '/ngo/reservations', icon: ClipboardList },
    { label: 'Pickup Tracking', to: '/ngo/tracking', icon: Truck },
    { label: 'Volunteer Management', to: '/ngo/volunteers', icon: Users },
    { label: 'Received Donations', to: '/ngo/received', icon: CheckCircle2 },
    { label: 'Impact Reports', to: '/ngo/impact', icon: BarChart3 },
    { label: 'Notifications', to: '/ngo/notifications', icon: Bell },
    { label: 'Organisation Profile', to: '/ngo/profile', icon: Building2 },
    { label: 'Settings', to: '/ngo/settings', icon: Settings },
  ],
  volunteer: [
    { label: 'Overview', to: '/volunteer', icon: LayoutDashboard, end: true },
    { label: 'Available Tasks', to: '/volunteer/tasks', icon: Compass },
    { label: 'My Assignments', to: '/volunteer/assignments', icon: ClipboardList },
    { label: 'Active Pickup', to: '/volunteer/active-pickup', icon: QrCode },
    { label: 'Completed Tasks', to: '/volunteer/history', icon: History },
    { label: 'Contribution History', to: '/volunteer/contributions', icon: BarChart3 },
    { label: 'Notifications', to: '/volunteer/notifications', icon: Bell },
    { label: 'My Profile', to: '/volunteer/profile', icon: UserCheck },
    { label: 'Settings', to: '/volunteer/settings', icon: Settings },
  ],
  admin: [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'Users', to: '/admin/users', icon: Users },
    { label: 'Food Providers', to: '/admin/providers', icon: Building2 },
    { label: 'NGOs', to: '/admin/ngos', icon: ShieldCheck },
    { label: 'Volunteers', to: '/admin/volunteers', icon: Truck },
    { label: 'Org Verification', to: '/admin/verification', icon: FileCheck2 },
    { label: 'Food Listings', to: '/admin/listings', icon: Package },
    { label: 'Reservations', to: '/admin/reservations', icon: ClipboardList },
    { label: 'Pickup Monitoring', to: '/admin/pickups', icon: Map },
    { label: 'Complaints', to: '/admin/complaints', icon: AlertTriangle },
    { label: 'Impact Analytics', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Reports', to: '/admin/reports', icon: History },
    { label: 'Platform Settings', to: '/admin/settings', icon: Settings },
  ],
};

export const DashboardLayout: React.FC<{ role: UserRole }> = ({ role }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');

  const {
    currentUser,
    loginAsDemo,
    logout,
    updateCurrentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    volunteerTasks,
    theme,
    toggleTheme,
  } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const activeUser = currentUser && currentUser.role === role ? currentUser : loginAsDemo(role);
  const navItems = ROLE_NAV[role];
  const roleNotifications = notifications.filter((n) => n.role === role || n.role === 'all');
  const unreadCount = roleNotifications.filter((n) => !n.read).length;
  const activeVolunteerTask = volunteerTasks.find(
    (t) => t.status !== 'open' && t.status !== 'delivered' && t.status !== 'cancelled'
  );
  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalQuery.trim()) return;
    const destMap: Record<UserRole, string> = {
      provider: `/provider/listings?q=${encodeURIComponent(globalQuery.trim())}`,
      ngo: `/ngo/discover?q=${encodeURIComponent(globalQuery.trim())}`,
      volunteer: `/volunteer/tasks?q=${encodeURIComponent(globalQuery.trim())}`,
      admin: `/admin/users?q=${encodeURIComponent(globalQuery.trim())}`,
    };
    navigate(destMap[role]);
    setGlobalQuery('');
  };

  const segments = location.pathname.split('/').filter(Boolean);

  const handleSwitchRole = (targetRole: UserRole) => {
    loginAsDemo(targetRole);
    setProfileOpen(false);
    toast({
      title: `Switched to ${targetRole.toUpperCase()} demo`,
      type: 'info',
    });
    navigate(`/${targetRole}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const renderSidebarLinks = (onSelect?: () => void) => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard navigation">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onSelect}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              isActive
                ? 'bg-forest text-ivory shadow-subtle dark:bg-emerald'
                : 'text-muted-foreground hover:bg-mint/45 hover:text-forest dark:hover:bg-muted dark:hover:text-foreground'
            )
          }
        >
          <item.icon className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-ivory/70 dark:bg-background">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-all duration-200 lg:flex',
          collapsed ? 'w-[74px]' : 'w-64'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          {!collapsed && <Logo to="/" />}
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {renderSidebarLinks()}

        {!collapsed && (
          <div className="space-y-2 border-t border-border p-3">
            <div className="rounded-xl bg-mint/50 p-3 text-xs dark:bg-muted">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold text-forest dark:text-mint capitalize">{role} Portal</p>
                {role === 'volunteer' && (
                  <span className="rounded-full bg-emerald/15 px-2 py-0.5 text-[10px] font-semibold capitalize text-emerald-700 dark:text-emerald-400">
                    {activeUser.availability || 'available'}
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-muted-foreground">
                {activeUser.organisationName || activeUser.name}
              </p>
              {role === 'volunteer' && activeVolunteerTask && (
                <Link
                  to="/volunteer/active-pickup"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald animate-pulse" />
                  Active Pickup Ready →
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground transition hover:bg-coral-soft hover:text-coral-dark"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex h-full w-72 flex-col border-r border-border bg-card"
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-4">
                <Logo to="/" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {renderSidebarLinks(() => setMobileOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-border p-2 text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-xs sm:flex">
              <Link to="/" className="text-muted-foreground hover:text-foreground">
                FoodBridge
              </Link>
              {segments.map((seg, i) => (
                <React.Fragment key={seg + i}>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="font-semibold capitalize text-foreground">
                    {seg.replace(/-/g, ' ')}
                  </span>
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleGlobalSearch} className="relative hidden md:block">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder={
                  role === 'provider'
                    ? 'Search listings...'
                    : role === 'volunteer'
                    ? 'Search tasks...'
                    : 'Search...'
                }
                className="h-9 w-44 rounded-lg border border-border bg-background pl-8 pr-3 text-xs focus:w-56 focus:outline-none focus:ring-2 focus:ring-emerald transition-all"
              />
            </form>

            <span className="hidden text-xs font-medium text-muted-foreground xl:inline">
              {todayFormatted}
            </span>

            {role === 'provider' && (
              <Link
                to="/provider/create"
                className="hidden items-center gap-1.5 rounded-lg bg-forest px-3 py-1.5 text-xs font-semibold text-ivory transition hover:bg-forest-800 sm:inline-flex"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                New Listing
              </Link>
            )}

            {role === 'volunteer' && (
              <select
                aria-label="Volunteer availability"
                value={activeUser.availability || 'available'}
                onChange={(e) => {
                  const next = e.target.value as 'available' | 'busy' | 'offline';
                  updateCurrentUser({ availability: next });
                  toast({ title: `Availability set to ${next}`, type: 'info' });
                }}
                className="h-9 rounded-lg border border-emerald/40 bg-mint/50 px-2.5 text-xs font-semibold text-forest focus:outline-none dark:bg-emerald/20 dark:text-mint"
              >
                <option value="available">Available</option>
                <option value="busy">Busy</option>
                <option value="offline">Offline</option>
              </select>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-coral text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl border border-border bg-card p-3 shadow-elevated"
                  >
                    <div className="flex items-center justify-between border-b border-border pb-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Notifications
                      </span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-emerald hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                      {roleNotifications.length === 0 ? (
                        <p className="py-4 text-center text-xs text-muted-foreground">
                          No notifications yet.
                        </p>
                      ) : (
                        roleNotifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={cn(
                              'w-full rounded-xl p-2.5 text-left transition hover:bg-muted',
                              !n.read && 'bg-mint/40 dark:bg-emerald/10'
                            )}
                          >
                            <p className="text-xs font-semibold text-foreground">{n.title}</p>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">{n.message}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile & Demo Role Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-border bg-background px-2.5 py-1.5 text-left hover:bg-muted"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest text-xs font-bold text-ivory">
                  {activeUser.name.charAt(0)}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold leading-none text-foreground">
                    {activeUser.name}
                  </p>
                  <p className="mt-0.5 text-[10px] capitalize text-emerald-700 dark:text-emerald-400">
                    {role} (Demo)
                  </p>
                </div>
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-60 rounded-2xl border border-border bg-card p-2 shadow-elevated"
                  >
                    <div className="border-b border-border px-3 py-2">
                      <p className="text-xs font-bold text-foreground">{activeUser.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{activeUser.email}</p>
                    </div>
                    <div className="py-1.5">
                      <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Switch Demo Role
                      </p>
                      {(['provider', 'ngo', 'volunteer', 'admin'] as UserRole[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => handleSwitchRole(r)}
                          className={cn(
                            'flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium capitalize hover:bg-muted',
                            r === role && 'bg-mint/60 font-semibold text-forest'
                          )}
                        >
                          <span>{r}</span>
                          {r === role && <span className="h-1.5 w-1.5 rounded-full bg-emerald" />}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-border pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-coral-dark hover:bg-coral-soft"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation (especially helpful for Volunteer mobile-first experience) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-border bg-card/95 py-2 backdrop-blur-md lg:hidden"
      >
        {navItems.slice(0, 4).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium',
                isActive ? 'text-forest dark:text-mint font-semibold' : 'text-muted-foreground'
              )
            }
          >
            <item.icon className="h-4 w-4" />
            <span className="max-w-[68px] truncate">{item.label.split(' ')[0]}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
