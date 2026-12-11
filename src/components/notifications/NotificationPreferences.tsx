import React, { useState } from 'react';
import { Bell, Mail, MessageSquare, RotateCcw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { integrationStatus } from '@/config/apiConfig';
import { emailService } from '@/services/external/emailService';
import { pushService } from '@/services/external/pushService';
import { whatsappService } from '@/services/external/whatsappService';

const PREF_ROWS: {
  key:
    | 'foodAlerts'
    | 'reservationUpdates'
    | 'pickupReminders'
    | 'deliveryUpdates'
    | 'urgentAlerts'
    | 'organisationAnnouncements'
    | 'emailEnabled';
  label: string;
  desc: string;
}[] = [
  { key: 'foodAlerts', label: 'Food availability alerts', desc: 'Nearby surplus batches posted within your zone.' },
  { key: 'reservationUpdates', label: 'Reservation updates', desc: 'Requests, approvals, and cancellations.' },
  { key: 'pickupReminders', label: 'Pickup reminders', desc: 'Upcoming collection window alerts.' },
  { key: 'deliveryUpdates', label: 'Delivery updates', desc: 'QR handover and shelter arrival confirmations.' },
  { key: 'urgentAlerts', label: 'Urgent deadline alerts', desc: 'Batches expiring within 2–4 hours.' },
  { key: 'organisationAnnouncements', label: 'Organisation announcements', desc: 'Verification and policy updates.' },
  { key: 'emailEnabled', label: 'Email notification digest (Demo)', desc: 'Summary emails when backend is connected.' },
];

export const NotificationPreferencesPanel: React.FC = () => {
  const {
    currentUser,
    notificationPreferences,
    updateNotificationPreferences,
    resetNotificationPreferences,
  } = useApp();
  const { toast } = useToast();
  const [whatsappOptIn, setWhatsappOptIn] = useState(false);

  const browserPermission =
    typeof window !== 'undefined' && 'Notification' in window
      ? window.Notification.permission
      : 'unsupported';

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-bold">Notification Preferences</h2>
          <p className="text-xs text-muted-foreground">
            Control alert channels and demo notification categories.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            resetNotificationPreferences();
            toast({ title: 'Notification preferences reset', type: 'info' });
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset Defaults
        </Button>
      </div>

      <div className="space-y-2.5">
        {PREF_ROWS.map((row) => (
          <label
            key={row.key}
            className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border p-3.5 transition hover:bg-muted/30"
          >
            <div>
              <p className="text-sm font-semibold text-foreground">{row.label}</p>
              <p className="text-xs text-muted-foreground">{row.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={notificationPreferences[row.key]}
              onChange={(e) => updateNotificationPreferences({ [row.key]: e.target.checked })}
              className="h-4 w-4 accent-[#29505B]"
            />
          </label>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#29505B]/20 bg-muted/30 p-3.5">
          <div className="flex items-start gap-2.5">
            <Bell className="mt-0.5 h-4 w-4 text-[#BC6C29]" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                Browser Push Notifications (Service Required)
              </p>
              <p className="text-xs text-muted-foreground">
                Browser permission: <strong className="capitalize">{browserPermission}</strong>. Live
                push delivery requires backend web-push integration.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const res = await pushService.requestPermissionAndRegister(currentUser?.id);
              toast({
                title: `Push status: ${res.permission}`,
                description: res.message,
                type: res.permission === 'granted' ? 'success' : 'info',
              });
            }}
          >
            Enable Browser Push
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3.5">
          <div className="flex items-start gap-2.5">
            <MessageSquare className="mt-0.5 h-4 w-4 text-emerald-700" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                WhatsApp Alerts (Optional Opt-In)
              </p>
              <p className="text-xs text-muted-foreground">
                Requires explicit consent and backend Meta WhatsApp Cloud API endpoint ({integrationStatus.backendApi ? 'Backend Connected' : 'Demo Fallback'}).
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              aria-label="Opt in to WhatsApp alerts"
              checked={whatsappOptIn}
              onChange={(e) => setWhatsappOptIn(e.target.checked)}
              className="h-4 w-4 accent-[#29505B]"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                const res = await whatsappService.sendTemplateAlert({
                  phone: currentUser?.phone || '+910000000000',
                  template: 'pickup_reminder',
                  consentGranted: whatsappOptIn,
                  variables: [currentUser?.name || 'FoodBridge Partner', 'Pickup window reminder'],
                });
                toast({
                  title: res.sent ? 'WhatsApp Alert Sent' : 'WhatsApp Status',
                  description: res.message,
                  type: res.sent ? 'success' : 'info',
                });
              }}
            >
              Test WhatsApp
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3.5">
          <div className="flex items-start gap-2.5">
            <Mail className="mt-0.5 h-4 w-4 text-[#29505B]" />
            <div>
              <p className="text-sm font-semibold text-foreground">
                Transactional Email (Resend Backend)
              </p>
              <p className="text-xs text-muted-foreground">
                Status: {integrationStatus.backendApi ? 'Backend API Configured' : 'Demo Fallback (VITE_API_BASE_URL unset)'}.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const res = await emailService.sendTransactionalEmail({
                to: currentUser?.email || 'partner@foodbridge.org',
                event: 'account_notice',
                subject: 'FoodBridge Email Channel Verification',
                data: { partner: currentUser?.name || 'Partner' },
              });
              toast({
                title: res.sent ? 'Email Dispatched' : 'Email Workflow',
                description: res.message,
                type: res.sent ? 'success' : 'info',
              });
            }}
          >
            Test Email
          </Button>
        </div>
      </div>

      <Button
        onClick={() => toast({ title: 'Notification preferences saved', type: 'success' })}
      >
        Save Preferences
      </Button>
    </div>
  );
};
