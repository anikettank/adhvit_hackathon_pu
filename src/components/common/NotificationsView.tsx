import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export const NotificationsView: React.FC<{ role: UserRole }> = ({ role }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread' | 'urgent'>('all');

  const roleList = useMemo(
    () => notifications.filter((n) => n.role === role || n.role === 'all'),
    [notifications, role]
  );

  const filtered = useMemo(() => {
    if (filter === 'unread') return roleList.filter((n) => !n.read);
    if (filter === 'urgent') return roleList.filter((n) => n.type === 'urgent' || n.type === 'warning');
    return roleList;
  }, [roleList, filter]);

  const unreadCount = roleList.filter((n) => !n.read).length;

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Notifications {unreadCount > 0 && <span className="text-emerald">({unreadCount})</span>}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Simulated real-time alerts for your {role} workspace.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </Button>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-card p-1 w-fit">
        {(['all', 'unread', 'urgent'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              'rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition',
              filter === tab
                ? 'bg-forest text-ivory'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {tab === 'urgent' ? 'Priority & Reminders' : tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications in this view"
          description="You are all caught up! Switch filters or check back for new activity."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={cn(
                'flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-emerald/40',
                !n.read && 'border-emerald/40 bg-mint/30 dark:bg-emerald/10'
              )}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint text-forest">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-heading text-sm font-bold text-foreground">{n.title}</p>
                    <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground">
                      {n.type}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</p>
                </div>
              </div>
              {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald" />}
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
};
