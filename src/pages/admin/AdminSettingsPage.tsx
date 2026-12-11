import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const AdminSettingsPage: React.FC = () => {
  const { resetDemoData } = useApp();
  const { toast } = useToast();

  const [radiusKm, setRadiusKm] = useState('15');
  const [pickupBufferMin, setPickupBufferMin] = useState('20');
  const [autoExpireHours, setAutoExpireHours] = useState('6');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: 'Platform configuration saved (Demo)', type: 'success' });
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Platform Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure matching radius, food categories, role permissions, and demo data state.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-7"
        >
          <h2 className="font-heading text-base font-bold">Matching &amp; Safety Thresholds</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Default Radius (km)
              </label>
              <input
                type="number"
                value={radiusKm}
                onChange={(e) => setRadiusKm(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Pickup Buffer (min)
              </label>
              <input
                type="number"
                value={pickupBufferMin}
                onChange={(e) => setPickupBufferMin(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Auto-Expire (hrs)
              </label>
              <input
                type="number"
                value={autoExpireHours}
                onChange={(e) => setAutoExpireHours(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          <Button type="submit">Save Configuration</Button>
        </form>

        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-5">
          <h2 className="font-heading text-base font-bold">Demo Environment Controls</h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            All listings, reservations, and verification changes persist in your browser’s
            localStorage. Reset below to restore initial sample data.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              resetDemoData();
              toast({ title: 'Demo data restored to defaults', type: 'info' });
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </Button>
        </div>
      </div>
    </PageTransition>
  );
};
