import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { StatusBadge } from '@/components/common/Badge';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { cn } from '@/utils/cn';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIME_SLOTS = ['Morning (8am-12pm)', 'Afternoon (12pm-5pm)', 'Evening (5pm-10pm)'];

export const VolunteerProfilePage: React.FC = () => {
  const { currentUser, updateCurrentUser } = useApp();
  const { toast } = useToast();

  const [name, setName] = useState(currentUser?.name || 'Rohan Kulkarni');
  const [email, setEmail] = useState(currentUser?.email || 'volunteer@foodbridge.demo');
  const [phone, setPhone] = useState(currentUser?.phone || '+91 99001 77889');
  const [transport, setTransport] = useState('Two-wheeler with 40L insulated thermal bag');
  const [availability, setAvailability] = useState<'available' | 'busy' | 'offline'>(
    currentUser?.availability || 'available'
  );
  const [areas, setAreas] = useState(
    currentUser?.preferredAreas?.join(', ') || 'Indiranagar, Koramangala, HSR Layout'
  );
  const [skills, setSkills] = useState(
    currentUser?.skills?.join(', ') || 'Cold-chain insulated bag, Food safety certified'
  );
  const [workingDays, setWorkingDays] = useState<string[]>(['Fri', 'Sat', 'Sun']);
  const [slots, setSlots] = useState<string[]>(['Afternoon (12pm-5pm)', 'Evening (5pm-10pm)']);
  const [radiusKm, setRadiusKm] = useState(10);

  const toggleDay = (day: string) =>
    setWorkingDays((p) => (p.includes(day) ? p.filter((d) => d !== day) : [...p, day]));

  const toggleSlot = (slot: string) =>
    setSlots((p) => (p.includes(slot) ? p.filter((s) => s !== slot) : [...p, slot]));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser({
      name,
      email,
      phone,
      availability,
      preferredAreas: areas.split(',').map((a) => a.trim()),
      skills: skills.split(',').map((s) => s.trim()),
    });
    toast({ title: 'Volunteer profile & availability saved', type: 'success' });
  };

  return (
    <PageTransition className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            My Profile &amp; Availability
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage personal details, transport capabilities, and active rescue schedule.
          </p>
        </div>
        <StatusBadge status={currentUser?.verificationStatus || 'verified'} />
      </div>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-7">
          <div className="flex items-center gap-4 border-b border-border pb-4">
            <img
              src={
                currentUser?.avatar ||
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
              }
              alt={name}
              className="h-14 w-14 rounded-2xl object-cover"
            />
            <div>
              <h2 className="font-heading text-lg font-bold">{name}</h2>
              <p className="inline-flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified FoodBridge Volunteer
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold uppercase text-muted-foreground">
                Full Name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                Transport Type
              </label>
              <input
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
              />
            </div>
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
          <div>
            <label className="text-xs font-semibold uppercase text-muted-foreground">Skills</label>
            <input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
            />
          </div>
          <Button type="submit">Save Profile &amp; Availability</Button>
        </div>

        {/* Availability Management */}
        <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-subtle lg:col-span-5">
          <h2 className="font-heading text-base font-bold">Availability Management</h2>

          <div className="grid grid-cols-3 gap-2">
            {(['available', 'busy', 'offline'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setAvailability(status);
                  updateCurrentUser({ availability: status });
                  toast({ title: `Status set to ${status}`, type: 'info' });
                }}
                className={cn(
                  'rounded-xl border py-2.5 text-xs font-bold capitalize transition',
                  availability === status
                    ? 'border-emerald bg-forest text-ivory'
                    : 'border-border bg-background text-muted-foreground hover:text-foreground'
                )}
              >
                {status}
              </button>
            ))}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              Preferred Working Days
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 text-xs font-semibold',
                    workingDays.includes(d)
                      ? 'border-emerald bg-mint text-forest'
                      : 'border-border text-muted-foreground'
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">
              Preferred Time Slots
            </p>
            <div className="mt-2 space-y-1.5">
              {TIME_SLOTS.map((s) => (
                <label
                  key={s}
                  className="flex items-center gap-2 rounded-lg border border-border p-2.5 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={slots.includes(s)}
                    onChange={() => toggleSlot(s)}
                    className="h-4 w-4 accent-forest"
                  />
                  <span>{s}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold uppercase text-muted-foreground">
              <span>Service Radius</span>
              <span className="text-foreground">{radiusKm} km</span>
            </div>
            <input
              type="range"
              min={3}
              max={25}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="mt-2 w-full accent-forest"
            />
          </div>
        </div>
      </form>
    </PageTransition>
  );
};
