import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const ProviderProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUser } = useApp();
  const { toast } = useToast();

  const [orgName, setOrgName] = useState(
    currentUser?.organisationName || 'The Green Leaf Bistro & Banquets'
  );
  const [contactName, setContactName] = useState(currentUser?.name || 'Aarav Mehta');
  const [phone, setPhone] = useState(currentUser?.phone || '+91 98450 11223');
  const [address, setAddress] = useState('100 Feet Road, Indiranagar, Bengaluru 560038');
  const [hours, setHours] = useState('11:00 AM – 11:30 PM');
  const [notifyReservations, setNotifyReservations] = useState(true);
  const [notifyReminders, setNotifyReminders] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({ name: contactName, phone, organisationName: orgName });
    toast({ title: 'Provider profile & settings saved', type: 'success' });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Organisation Profile &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage kitchen contact details, pickup hours, and alert preferences.
          </p>
        </div>
        <StatusBadge status="verified" />
      </div>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-7">
          <h2 className="font-heading text-base font-bold">Business &amp; Contact Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Organisation Name
              </label>
              <input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Primary Contact
              </label>
              <input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Operating Hours
              </label>
              <input
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Address</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
          <Button type="submit">Save Profile Changes</Button>
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-5">
          <h2 className="font-heading text-base font-bold">Notification &amp; Security</h2>
          <label className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
            <span>New NGO reservation alerts</span>
            <input
              type="checkbox"
              checked={notifyReservations}
              onChange={(e) => setNotifyReservations(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
            <span>Volunteer arrival reminders</span>
            <input
              type="checkbox"
              checked={notifyReminders}
              onChange={(e) => setNotifyReminders(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
          </label>
          <div className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Password</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => toast({ title: 'Password update simulated (Demo)', type: 'info' })}
            >
              Change Password
            </Button>
          </div>
        </div>
      </form>
    </PageTransition>
  );
};
