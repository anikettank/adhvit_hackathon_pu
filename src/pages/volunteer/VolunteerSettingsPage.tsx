import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const VolunteerSettingsPage: React.FC = () => {
  const { theme, toggleTheme } = useApp();
  const { toast } = useToast();

  const [newTaskAlerts, setNewTaskAlerts] = useState(true);
  const [deadlineReminders, setDeadlineReminders] = useState(true);
  const [smsFallback, setSmsFallback] = useState(false);

  return (
    <PageTransition className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Volunteer Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure task notifications, appearance, and account security.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle">
        <h2 className="font-heading text-base font-bold">Notifications</h2>
        <label className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
          <span>New nearby task alerts</span>
          <input
            type="checkbox"
            checked={newTaskAlerts}
            onChange={(e) => setNewTaskAlerts(e.target.checked)}
            className="h-4 w-4 accent-forest"
          />
        </label>
        <label className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
          <span>Pickup deadline reminders</span>
          <input
            type="checkbox"
            checked={deadlineReminders}
            onChange={(e) => setDeadlineReminders(e.target.checked)}
            className="h-4 w-4 accent-forest"
          />
        </label>
        <label className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
          <span>SMS fallback for urgent rescues</span>
          <input
            type="checkbox"
            checked={smsFallback}
            onChange={(e) => setSmsFallback(e.target.checked)}
            className="h-4 w-4 accent-forest"
          />
        </label>

        <div className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
          <span>App Theme ({theme})</span>
          <Button type="button" variant="outline" size="sm" onClick={toggleTheme}>
            {theme === 'light' ? (
              <>
                <Moon className="h-4 w-4" /> Dark Mode
              </>
            ) : (
              <>
                <Sun className="h-4 w-4" /> Light Mode
              </>
            )}
          </Button>
        </div>

        <Button onClick={() => toast({ title: 'Volunteer settings saved', type: 'success' })}>
          Save Settings
        </Button>
      </div>
    </PageTransition>
  );
};
