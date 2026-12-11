import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';

export const VolunteerProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUser } = useApp();
  const { toast } = useToast();

  const [name, setName] = useState(currentUser?.name || 'Rohan Kulkarni');
  const [phone, setPhone] = useState(currentUser?.phone || '+91 99001 77889');
  const [availability, setAvailability] = useState<'available' | 'busy' | 'offline'>(
    currentUser?.availability || 'available'
  );
  const [areas, setAreas] = useState(
    currentUser?.preferredAreas?.join(', ') || 'Indiranagar, Koramangala, HSR Layout'
  );
  const [skills, setSkills] = useState(
    currentUser?.skills?.join(', ') || 'Cold-chain insulated bag, Two-wheeler'
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name,
      phone,
      availability,
      preferredAreas: areas.split(',').map((a) => a.trim()),
      skills: skills.split(',').map((s) => s.trim()),
    });
    toast({ title: 'Volunteer profile updated', type: 'success' });
  };

  return (
    <PageTransition className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Volunteer Profile &amp; Preferences
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your availability, preferred rescue zones, and transport capabilities.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              Availability Status
            </label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value as typeof availability)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            >
              <option value="available">Available for Pickups</option>
              <option value="busy">Busy / On Route</option>
              <option value="offline">Offline</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">
              Preferred Service Areas
            </label>
            <input
              value={areas}
              onChange={(e) => setAreas(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold uppercase text-muted-foreground">
            Skills &amp; Equipment
          </label>
          <input
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
          />
        </div>
        <Button type="submit">Save Volunteer Profile</Button>
      </form>
    </PageTransition>
  );
};
