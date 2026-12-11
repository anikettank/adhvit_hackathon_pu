import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, RotateCcw, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const AdminSettingsPage: React.FC = () => {
  const { currentUser, resetDemoData } = useApp();
  const { toast } = useToast();

  const [radiusKm, setRadiusKm] = useState('15');
  const [pickupBufferMin, setPickupBufferMin] = useState('20');
  const [autoExpireHours, setAutoExpireHours] = useState('6');
  const [requireVerification, setRequireVerification] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast({ title: 'Platform configuration saved (Demo)', type: 'success' });
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Platform Settings &amp; Security Control
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure matching radius, verification rules, admin session security, and demo state.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-7"
        >
          <h2 className="font-heading text-base font-bold">Matching &amp; Verification Rules</h2>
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

          <label className="flex items-center justify-between rounded-xl border border-border p-3.5 text-sm">
            <span>Require document review before NGO reservation access</span>
            <input
              type="checkbox"
              checked={requireVerification}
              onChange={(e) => setRequireVerification(e.target.checked)}
              className="h-4 w-4 accent-[#29505B]"
            />
          </label>

          <Button type="submit">Save Configuration</Button>
        </form>

        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-5">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#BC6C29]" />
            <h2 className="font-heading text-base font-bold">Admin Access &amp; Security UI</h2>
          </div>
          <div className="space-y-1.5 rounded-xl bg-muted/40 p-3.5 text-xs text-muted-foreground">
            <p><strong className="text-foreground">Admin Account:</strong> {currentUser?.name || 'Dr. Kavita Rao'}</p>
            <p><strong className="text-foreground">Role:</strong> Platform Administrator (Demo)</p>
            <p className="inline-flex items-center gap-1 text-[#29505B] dark:text-[#D8E1E3]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#BC6C29]" />
              Note: Server-side RLS &amp; JWT checks will enforce actual permissions in backend phase.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to="/access/unauthorized">
              <Button size="sm" variant="outline">Unauthorized Page</Button>
            </Link>
            <Link to="/access/session-expired">
              <Button size="sm" variant="outline">Session Expired</Button>
            </Link>
            <Link to="/access/permission-denied">
              <Button size="sm" variant="outline">Permission Denied</Button>
            </Link>
          </div>

          <div className="border-t border-border pt-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                resetDemoData();
                toast({ title: 'Demo data restored to defaults', type: 'info' });
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset Demo Data
            </Button>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
