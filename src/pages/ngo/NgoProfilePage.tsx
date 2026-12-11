import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const NgoProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUser } = useApp();
  const { toast } = useToast();

  const [orgName, setOrgName] = useState(
    currentUser?.organisationName || 'HopeHands Community Kitchen'
  );
  const [regNo, setRegNo] = useState('NGO-KA-BLR-2021-8841');
  const [serviceArea, setServiceArea] = useState('Koramangala, Indiranagar, HSR Layout');
  const [capacityKg, setCapacityKg] = useState('250');
  const [hours, setHours] = useState('07:00 AM – 10:30 PM');
  const [requirements, setRequirements] = useState('Cooked Meals, Fresh Produce, Bakery & Bread');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({ organisationName: orgName });
    toast({ title: 'NGO profile & capacity updated', type: 'success' });
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            NGO Profile &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage shelter verification details, cold-storage capacity, and intake preferences.
          </p>
        </div>
        <StatusBadge status="verified" />
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-subtle"
      >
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
              Registration / 80G Number
            </label>
            <input
              value={regNo}
              onChange={(e) => setRegNo(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              Service Area
            </label>
            <input
              value={serviceArea}
              onChange={(e) => setServiceArea(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              Max Storage Capacity (kg)
            </label>
            <input
              type="number"
              value={capacityKg}
              onChange={(e) => setCapacityKg(e.target.value)}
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
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              Food Requirements
            </label>
            <input
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
        <Button type="submit">Save NGO Profile</Button>
      </form>
    </PageTransition>
  );
};
