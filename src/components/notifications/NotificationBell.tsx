import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Settings } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import { cn } from '@/utils/cn';

interface NotificationBellProps {
  role: UserRole;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  role,
  open,
  onToggle,
  onClose,
}) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();

  const roleNotifications = notifications.filter((n) => n.role === role || n.role === 'all');
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:text-foreground"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#BC6C29] text-[10px] font-bold text-white"
          >
            {unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute right-0 mt-2 w-80 rounded-2xl border border-border bg-card p-3 shadow-elevated z-50"
          >
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-xs font-bold uppercase tracking-wider">
                Notifications ({unreadCount})
              </span>
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-xs font-medium text-[#BC6C29] hover:underline"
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
                roleNotifications.slice(0, 5).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      onClose();
                      if (n.link) navigate(n.link);
                    }}
                    className={cn(
                      'w-full rounded-xl p-2.5 text-left transition hover:bg-muted',
                      !n.read && 'bg-[#D8E1E3]/60 dark:bg-[#29505B]/40'
                    )}
                  >
                    <p className="text-xs font-semibold text-foreground">{n.title}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-2">
                      {n.message}
                    </p>
                  </button>
                ))
              )}
            </div>

            <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate(`/${role}/notifications`);
                }}
                className="text-xs font-semibold text-[#29505B] hover:underline dark:text-[#D8E1E3]"
              >
                View All Notifications →
              </button>
              <button
                type="button"
                aria-label="Notification preferences"
                onClick={() => {
                  onClose();
                  navigate(`/${role}/notifications?tab=preferences`);
                }}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <Settings className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
