/**
 * 3-step registration page rendered at "/register".
 * Lets users pick a role (Food Provider, NGO, or Volunteer), fill role-specific details,
 * set a password, and accept food safety terms.
 */
import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, HeartHandshake, Truck, UtensilsCrossed } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { UserRole } from '@/types';
import { cn } from '@/utils/cn';

type RegisterRole = Extract<UserRole, 'provider' | 'ngo' | 'volunteer'>;

const ROLE_OPTIONS: {
  role: RegisterRole;
  title: string;
  desc: string;
  icon: React.ElementType;
}[] = [
  {
    role: 'provider',
    title: 'Food Provider',
    desc: 'Restaurant, hotel, hostel, canteen, or event organiser with edible surplus.',
    icon: UtensilsCrossed,
  },
  {
    role: 'ngo',
    title: 'NGO / Organisation',
    desc: 'Verified shelter, food bank, or community kitchen receiving donations.',
    icon: HeartHandshake,
  },
  {
    role: 'volunteer',
    title: 'Volunteer Driver',
    desc: 'Individual helping collect and deliver surplus food locally.',
    icon: Truck,
  },
];

export const RegisterPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = (searchParams.get('role') as RegisterRole) || 'provider';

  const [step, setStep] = useState(1);
  const [role, setRole] = useState<RegisterRole>(
    ['provider', 'ngo', 'volunteer'].includes(initialRole) ? initialRole : 'provider'
  );
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    location: 'Bengaluru',
    organisationName: '',
    registrationNumber: '',
    capacityKg: '150',
    vehicleType: 'Two-wheeler with insulated bag',
    password: '',
    acceptedTerms: false,
  });
  const [error, setError] = useState('');

  const { registerDemoUser } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const updateField = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError('');
  };

  const handleNext = () => {
    if (step === 2) {
      if (!form.name.trim() || !form.email.includes('@') || !form.phone.trim()) {
        setError('Please complete your name, valid email, and phone number.');
        return;
      }
      if (role !== 'volunteer' && !form.organisationName.trim()) {
        setError('Please enter your organisation name.');
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!form.acceptedTerms) {
      setError('Please accept the Terms & Food Safety Guidelines.');
      return;
    }

    const res = await registerDemoUser({
      name: form.name,
      email: form.email,
      phone: form.phone,
      role,
      location: form.location,
      organisationName: role === 'volunteer' ? undefined : form.organisationName,
      password: form.password,
    });

    toast({
      title: res.error ? 'Registered locally (Supabase check)' : 'Registration complete',
      description: res.error || `Welcome to FoodBridge! Redirecting to your ${role} dashboard.`,
      type: res.error ? 'warning' : 'success',
    });
    navigate(`/${role}`);
  };

  return (
    <PageTransition className="min-h-screen bg-ivory px-4 py-10 dark:bg-background sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <Logo to="/" />
          <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Already registered? <span className="font-semibold text-emerald">Sign in</span>
          </Link>
        </div>

        <div className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-card sm:p-10">
          {/* Step Indicator */}
          <div className="flex items-center justify-between">
            {[
              { n: 1, label: 'Select Role' },
              { n: 2, label: 'Profile & Details' },
              { n: 3, label: 'Security & Terms' },
            ].map((item, idx) => (
              <React.Fragment key={item.n}>
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors',
                      step > item.n
                        ? 'bg-emerald text-white'
                        : step === item.n
                        ? 'bg-forest text-ivory'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {step > item.n ? <Check className="h-4 w-4" /> : item.n}
                  </div>
                  <span
                    className={cn(
                      'hidden text-xs font-semibold sm:inline',
                      step >= item.n ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {item.label}
                  </span>
                </div>
                {idx < 2 && <div className="mx-3 h-0.5 flex-1 bg-border" />}
              </React.Fragment>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="mt-8 space-y-5"
              >
                <div>
                  <h1 className="font-heading text-2xl font-bold text-foreground">
                    How will you use FoodBridge?
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Choose your primary role to tailor your dashboard and onboarding fields.
                  </p>
                </div>

                <div className="grid gap-3.5">
                  {ROLE_OPTIONS.map((opt) => {
                    const active = role === opt.role;
                    return (
                      <button
                        key={opt.role}
                        type="button"
                        onClick={() => setRole(opt.role)}
                        className={cn(
                          'flex items-start gap-4 rounded-2xl border p-4 text-left transition-all',
                          active
                            ? 'border-emerald bg-mint/40 shadow-subtle'
                            : 'border-border bg-background hover:border-emerald/40'
                        )}
                      >
                        <div
                          className={cn(
                            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                            active ? 'bg-forest text-ivory' : 'bg-muted text-foreground'
                          )}
                        >
                          <opt.icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-heading text-base font-bold text-foreground">{opt.title}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{opt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <Button onClick={handleNext} size="lg">
                    Continue
                  </Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="mt-8 space-y-4"
              >
                <h2 className="font-heading text-2xl font-bold text-foreground">
                  {role === 'volunteer' ? 'Volunteer Details' : 'Organisation & Contact Details'}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground">
                      Full Name *
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="Priya Nair"
                      className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="name@organisation.org"
                      className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground">
                      Phone Number *
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+91 98450 12345"
                      className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground">
                      City / Area
                    </label>
                    <input
                      value={form.location}
                      onChange={(e) => updateField('location', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {role !== 'volunteer' ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        Organisation Name *
                      </label>
                      <input
                        value={form.organisationName}
                        onChange={(e) => updateField('organisationName', e.target.value)}
                        placeholder={
                          role === 'provider' ? 'The Green Leaf Bistro' : 'HopeHands Kitchen'
                        }
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase text-muted-foreground">
                        {role === 'provider' ? 'FSSAI / License No.' : 'NGO Registration No.'}
                      </label>
                      <input
                        value={form.registrationNumber}
                        onChange={(e) => updateField('registrationNumber', e.target.value)}
                        placeholder="Optional for demo"
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs font-semibold uppercase text-muted-foreground">
                      Transport &amp; Equipment
                    </label>
                    <input
                      value={form.vehicleType}
                      onChange={(e) => updateField('vehicleType', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                    />
                  </div>
                )}

                {error && <p className="text-xs text-coral-dark">{error}</p>}

                <div className="flex justify-between pt-3">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Back
                  </Button>
                  <Button onClick={handleNext}>Continue</Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.form
                key="step3"
                onSubmit={handleFinish}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                className="mt-8 space-y-5"
              >
                <h2 className="font-heading text-2xl font-bold text-foreground">
                  Set Password &amp; Confirm Guidelines
                </h2>

                <div>
                  <label className="text-xs font-semibold uppercase text-muted-foreground">
                    Create Password *
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                  />
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-border bg-ivory/70 p-4 text-xs text-muted-foreground dark:bg-muted/30">
                  <input
                    type="checkbox"
                    checked={form.acceptedTerms}
                    onChange={(e) => updateField('acceptedTerms', e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-forest"
                  />
                  <span>
                    I accept the FoodBridge Terms of Service and commit to following food safety,
                    hygiene, and accurate handover protocols.
                  </span>
                </label>

                {error && <p className="text-xs text-coral-dark">{error}</p>}

                <div className="flex justify-between pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(2)}>
                    Back
                  </Button>
                  <Button type="submit" size="lg">
                    Complete Registration
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageTransition>
  );
};
