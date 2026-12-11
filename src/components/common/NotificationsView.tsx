import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, Check, CheckCheck, ExternalLink, Search, Settings, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { UrgentFoodAlert } from '@/components/notifications/UrgentFoodAlert';
import { NotificationPreferencesPanel } from '@/components/notifications/NotificationPreferences';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { NotificationCategory, UserRole } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const CATEGORIES: { value: 'all' | NotificationCategory; label: string }[] = [
  { value: 'all', label: 'All Notifications' },
  { value: 'food_alerts', label: 'Food Alerts' },
  { value: 'reservations', label: 'Reservations' },
  { value: 'pickups', label: 'Pickups & Deliveries' },
  { value: 'volunteer', label: 'Volunteer Updates' },
  { value: 'organisation', label: 'Organisation Updates' },
  { value: 'system', label: 'System' },
];

const PAGE_SIZE = 5;

export const NotificationsView: React.FC<{ role: UserRole }> = ({ role }) => {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') === 'preferences' ? 'preferences' : 'center';
  const [category, setCategory] = useState<'all' | NotificationCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read' | 'today' | 'week'>('all');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);

  const roleList = useMemo(
    () => notifications.filter((n) => n.role === role || n.role === 'all'),
    [notifications, role]
  );

  const filtered = useMemo(() => {
    const now = Date.now();
    return roleList
      .filter((n) => {
        if (category !== 'all' && n.category !== category) return false;
        if (statusFilter === 'unread' && n.read) return false;
        if (statusFilter === 'read' && !n.read) return false;
        if (statusFilter === 'today' && now - new Date(n.createdAt).getTime() > 86400000) return false;
        if (statusFilter === 'week' && now - new Date(n.createdAt).getTime() > 7 * 86400000) return false;
        if (
          search &&
          !n.title.toLowerCase().includes(search.toLowerCase()) &&
          !n.message.toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) =>
        sortOrder === 'newest'
          ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
  }, [roleList, category, statusFilter, search, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const unreadCount = roleList.filter((n) => !n.read).length;

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Notification Center{' '}
            {unreadCount > 0 && <span className="text-[#BC6C29]">({unreadCount} unread)</span>}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Role-tailored alerts, urgent deadline warnings, and preferences for {role}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant={activeTab === 'center' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSearchParams({})}
          >
            <Bell className="h-4 w-4" /> Inbox
          </Button>
          <Button
            variant={activeTab === 'preferences' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setSearchParams({ tab: 'preferences' })}
          >
            <Settings className="h-4 w-4" /> Preferences
          </Button>
          {activeTab === 'center' && (
            <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </Button>
          )}
        </div>
      </div>

      {activeTab === 'preferences' ? (
        <NotificationPreferencesPanel />
      ) : (
        <>
          <UrgentFoodAlert />

          {/* Category Pills */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => {
                  setCategory(c.value);
                  setPage(1);
                }}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-semibold transition',
                  category === c.value
                    ? 'border-[#29505B] bg-[#29505B] text-white'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                )}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Search, Status Filter, Sort */}
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-subtle">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search notifications..."
                className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as typeof statusFilter);
                setPage(1);
              }}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="all">All</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          {paginated.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications match your filters"
              description="Clear search or category filters to view all activity."
            />
          ) : (
            <div className="space-y-3">
              {paginated.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    'flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-4 transition sm:flex-row sm:items-center',
                    !n.read && 'border-[#BC6C29]/45 bg-[#D8E1E3]/45 dark:bg-[#29505B]/35'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#29505B]/10 text-[#29505B] dark:text-[#D8E1E3]">
                      <Bell className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-heading text-sm font-bold text-foreground">{n.title}</p>
                        {n.entityName && (
                          <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                            {n.entityName}
                          </span>
                        )}
                        {!n.read && <span className="h-2 w-2 rounded-full bg-[#BC6C29]" />}
                      </div>
                      <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDateTime(n.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-1.5">
                    {!n.read && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markNotificationRead(n.id)}
                      >
                        <Check className="h-3.5 w-3.5" /> Read
                      </Button>
                    )}
                    {n.link && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          markNotificationRead(n.id);
                          navigate(n.link!);
                        }}
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Details
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Delete notification"
                      onClick={() => {
                        deleteNotification(n.id);
                        toast({ title: 'Notification deleted', type: 'info' });
                      }}
                      className="text-[#BC6C29] hover:bg-[#BC6C29]/15"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </PageTransition>
  );
};
