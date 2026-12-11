import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export const NotificationsView: React.FC<{ role: UserRole }> = ({ role }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const list = notifications.filter((n) => n.role === role || n.role === 'all');

  return (
    <PageTransition className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Simulated real-time updates for your {role} workspace.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          <CheckCheck className="h-4 w-4" />
          Mark All Read
        </Button>
      </div>

      <div className="space-y-3">
        {list.map((n) => (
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
                <p className="font-heading text-sm font-bold text-foreground">{n.title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">{formatDateTime(n.createdAt)}</p>
              </div>
            </div>
            {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald" />}
          </div>
        ))}
      </div>
    </PageTransition>
  );
};
