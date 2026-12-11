import React, { useState } from 'react';
import { Building2, Moon, Shield, Sun } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const ProviderProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUser, theme, toggleTheme } = useApp();
  const { toast } = useToast();

  const [orgName, setOrgName] = useState(
    currentUser?.organisationName || 'The Green Leaf Bistro & Banquets'
  );
  const [businessCat, setBusinessCat] = useState('Restaurant & Banquet Catering');
  const [description, setDescription] = useState(
    'Zero-waste kitchen partner donating unserved lunch & evening banquet surplus in Indiranagar.'
  );
  const [contactName, setContactName] = useState(currentUser?.name || 'Aarav Mehta');
  const [email, setEmail] = useState(currentUser?.email || 'provider@foodbridge.demo');
  const [phone, setPhone] = useState(currentUser?.phone || '+91 98450 11223');
  const [address, setAddress] = useState('100 Feet Road, Indiranagar, Bengaluru 560038');
  const [hours, setHours] = useState('11:00 AM – 11:30 PM');

  const [notifyReservations, setNotifyReservations] = useState(true);
  const [notifyReminders, setNotifyReminders] = useState(true);
  const [notifyExpiry, setNotifyExpiry] = useState(true);
  const [showPublicProfile, setShowPublicProfile] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({ name: contactName, phone, email, organisationName: orgName });
    toast({ title: 'Organisation profile & settings saved', type: 'success' });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Organisation Profile &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage kitchen identity, contact details, notifications, theme, and privacy.
          </p>
        </div>
        <StatusBadge status="verified" />
      </div>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-7">
          <div className="flex items-center gap-4 border-b border-border pb-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-ivory">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold">{orgName}</h2>
              <p className="text-xs text-muted-foreground">{businessCat}</p>
            </div>
          </div>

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
                Business Category
              </label>
              <input
                value={businessCat}
                onChange={(e) => setBusinessCat(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Contact Person
              </label>
              <input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              Organisation Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Address</label>
            <input
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
          <Button type="submit">Save Profile &amp; Settings</Button>
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-5">
          <h2 className="font-heading text-base font-bold">Preferences, Theme &amp; Privacy</h2>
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
          <label className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
            <span>Listing expiry warnings</span>
            <input
              type="checkbox"
              checked={notifyExpiry}
              onChange={(e) => setNotifyExpiry(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
            <span className="inline-flex items-center gap-2">
              <Shield className="h-4 w-4 text-emerald" />
              Show organisation on public impact map
            </span>
            <input
              type="checkbox"
              checked={showPublicProfile}
              onChange={(e) => setShowPublicProfile(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
          </label>

          <div className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
            <span>Interface Theme ({theme})</span>
            <Button type="button" variant="outline" size="sm" onClick={toggleTheme}>
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5" /> Dark
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5" /> Light
                </>
              )}
            </Button>
          </div>

          <div className="border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Account Security</p>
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
