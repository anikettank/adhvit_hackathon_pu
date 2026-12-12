/**
 * Role-aware split-screen Registration page rendered at "/register".
 * Matches the split-screen Login experience, supports ?role=provider|ngo|volunteer,
 * renders distinct role-specific fields, and validates password + food safety acceptance.
 */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HeartHandshake,
  ShieldCheck,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { UserRole } from '@/types';
import { cn } from '@/utils/cn';

type RegisterRole = Extract<UserRole, 'provider' | 'ngo' | 'volunteer'>;

const ROLE_CONFIG: Record<
  RegisterRole,
  {
    title: string;
    short: string;
    headline: string;
    subtitle: string;
    bullets: string[];
    icon: React.ElementType;
  }
> = {
  provider: {
    title: 'Food Provider Registration',
    short: 'Food Provider',
    headline: 'Turn Daily Kitchen Surplus Into Verified Meals.',
    subtitle:
      'Onboard your restaurant, hotel, hostel, or catering kitchen to share edible surplus with nearby NGOs.',
    bullets: [
      'Post listings in under 90 seconds with AI assistance',
      'Track reservations & QR-verified volunteer pickups',
      'Export ESG & waste-avoidance impact certificates',
    ],
    icon: UtensilsCrossed,
  },
  ngo: {
    title: 'NGO & Shelter Registration',
    short: 'NGO / Shelter',
    headline: 'Receive Fresh Surplus Food Matched to Your Capacity.',
    subtitle:
      'Register your verified shelter, food bank, or community kitchen to discover and reserve nearby batches.',
    bullets: [
      'Live GPS & OpenStreetMap surplus discovery',
      'Partial reservations tailored to your daily storage',
      'Real-time volunteer dispatch & delivery alerts',
    ],
    icon: HeartHandshake,
  },
  volunteer: {
    title: 'Volunteer Driver Registration',
    short: 'Volunteer Driver',
    headline: 'Deliver Surplus Meals Across Your Neighbourhood.',
    subtitle:
      'Join our last-mile rescue fleet to collect food from kitchens and deliver safely to verified shelters.',
    bullets: [
      'Flexible local tasks sorted by distance & urgency',
      'Turn-by-turn OpenStreetMap road route previews',
      'Instant QR handover verification & hour logs',
    ],
    icon: Truck,
  },
};

export const RegisterPage: React.FC<{ fixedRole?: RegisterRole }> = ({ fixedRole }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = (fixedRole || searchParams.get('role')) as RegisterRole | null;

  const [role, setRole] = useState<RegisterRole>(
    initialParam && ROLE_CONFIG[initialParam] ? initialParam : 'provider'
  );
  const [step, setStep] = useState<1 | 2>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verificationSentTo, setVerificationSentTo] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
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

  useEffect(() => {
    const nextRole = (fixedRole || searchParams.get('role')) as RegisterRole | null;
    if (nextRole && ROLE_CONFIG[nextRole]) {
      setRole(nextRole);
    }
  }, [fixedRole, searchParams]);

  const meta = ROLE_CONFIG[role];

  const updateField = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError('');
  };

  const handleSelectRole = (nextRole: RegisterRole) => {
    setRole(nextRole);
    setStep(1);
    setError('');
    setVerificationSentTo('');
    if (fixedRole) {
      navigate(`/auth/${nextRole}/register`);
    } else {
      setSearchParams({ role: nextRole });
    }
  };

  const handleContinue = () => {
    if (!form.name.trim() || !form.email.includes('@') || !form.phone.trim()) {
      setError('Please enter your full name, a valid email address, and phone number.');
      return;
    }
    if (role !== 'volunteer' && !form.organisationName.trim()) {
      setError(
        role === 'provider'
          ? 'Please enter your restaurant, hotel, or kitchen name.'
          : 'Please enter your NGO or shelter name.'
      );
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!form.acceptedTerms) {
      setError('Please accept the Terms & Food Safety Guidelines.');
      return;
    }

    setSubmitting(true);
    const res = await registerDemoUser({
      name: form.name,
      email: form.email,
      phone: form.phone,
      role,
      location: form.location || 'Local Hub',
      organisationName: role === 'volunteer' ? undefined : form.organisationName,
      password: form.password,
    });
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      toast({ title: 'Registration failed', description: res.error, type: 'error' });
      return;
    }

    if (res.needsEmailConfirmation) {
      setVerificationSentTo(form.email);
      toast({
        title: 'Verification email sent',
        description: `Please confirm ${form.email} before signing in.`,
        type: 'info',
      });
      return;
    }

    toast({
      title: 'Registration complete',
      description: `Welcome to Share Dish! Opening your ${meta.short} dashboard.`,
      type: 'success',
    });
    navigate(`/${role}`);
  };

  return (
    <PageTransition className="flex min-h-screen bg-[#FAF7F2] dark:bg-[#0F1E23]">
      {/* Role-Tailored Left Panel */}
      <div className="hidden w-5/12 flex-col justify-between bg-[#29505B] p-12 text-[#FAF7F2] dark:bg-[#13252B] lg:flex">
        <Logo to="/" variant="light" showTagline />

        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#D8E1E3]">
            <meta.icon className="h-3.5 w-3.5 text-[#BC6C29]" />
            {meta.title}
          </span>
          <h1 className="font-heading text-4xl font-extrabold leading-tight text-white">
            {meta.headline}
          </h1>
          <p className="text-sm leading-relaxed text-[#D8E1E3]/85">{meta.subtitle}</p>
          <ul className="space-y-2.5 pt-2">
            {meta.bullets.map((b) => (
              <li key={b} className="flex items-center gap-2.5 text-xs font-medium text-[#D8E1E3]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#BC6C29]" />
                {b}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#1B363E]/80 px-5 py-4 text-xs text-[#D8E1E3]">
          <span>Already registered as {meta.short}?</span>
          <Link to={`/auth/${role}/login`} className="font-bold text-[#BC6C29] hover:underline">
            Sign in →
          </Link>
        </div>
      </div>

      {/* Right Registration Workspace */}
      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-lg">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo to="/" />
            <Link to={`/login?role=${role}`} className="text-xs font-semibold text-[#BC6C29]">
              Sign in →
            </Link>
          </div>

          {/* Role Switcher Tabs */}
          <div className="mb-6 grid grid-cols-3 gap-1.5 rounded-xl border border-border bg-white p-1 dark:bg-[#162A30]">
            {(Object.keys(ROLE_CONFIG) as RegisterRole[]).map((r) => {
              const Icon = ROLE_CONFIG[r].icon;
              const isSelected = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleSelectRole(r)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition',
                    isSelected
                      ? 'bg-[#29505B] text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{ROLE_CONFIG[r].short}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
                {meta.title}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Step {step} of 2 — {step === 1 ? 'Organisation & Contact Details' : 'Account Security'}
              </p>
            </div>
            <span className="rounded-full bg-[#BC6C29]/15 px-3 py-1 text-xs font-bold text-[#BC6C29]">
              Step {step}/2
            </span>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-[#BC6C29]/40 bg-[#BC6C29]/10 px-4 py-2.5 text-xs font-medium text-[#BC6C29]">
              {error}
            </div>
          )}

          {verificationSentTo ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-[#29505B]/20 bg-white p-6 dark:bg-[#162A30]">
              <h3 className="font-heading text-lg font-bold text-foreground">
                Verify Your Email Address
              </h3>
              <p className="text-sm text-muted-foreground">
                We sent a confirmation link to <strong>{verificationSentTo}</strong>. Click the link
                in your inbox, then sign in to your {meta.short} portal.
              </p>
              <Link to={`/auth/${role}/login`} className="inline-block">
                <Button>Go to {meta.short} Sign In →</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {step === 1 ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Full Name *
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="e.g. Aarav Mehta"
                      className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@organisation.org"
                      className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Phone Number *
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      placeholder="+91 98450 12345"
                      className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      City / Area *
                    </label>
                    <input
                      value={form.location}
                      onChange={(e) => updateField('location', e.target.value)}
                      placeholder="e.g. Indiranagar, Bengaluru"
                      className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                    />
                  </div>
                </div>

                {role === 'provider' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Kitchen / Business Name *
                      </label>
                      <input
                        value={form.organisationName}
                        onChange={(e) => updateField('organisationName', e.target.value)}
                        placeholder="The Green Leaf Bistro"
                        className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        FSSAI / Business Reg. No.
                      </label>
                      <input
                        value={form.registrationNumber}
                        onChange={(e) => updateField('registrationNumber', e.target.value)}
                        placeholder="Optional license ID"
                        className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                      />
                    </div>
                  </div>
                )}

                {role === 'ngo' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        NGO / Shelter Name *
                      </label>
                      <input
                        value={form.organisationName}
                        onChange={(e) => updateField('organisationName', e.target.value)}
                        placeholder="HopeHands Community Kitchen"
                        className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Daily Storage Capacity (kg)
                      </label>
                      <input
                        type="number"
                        value={form.capacityKg}
                        onChange={(e) => updateField('capacityKg', e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                      />
                    </div>
                  </div>
                )}

                {role === 'volunteer' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Transport &amp; Equipment
                    </label>
                    <select
                      value={form.vehicleType}
                      onChange={(e) => updateField('vehicleType', e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                    >
                      <option>Two-wheeler with insulated bag</option>
                      <option>Car / Hatchback</option>
                      <option>Cargo Van / Mini Truck</option>
                      <option>Bicycle / On-foot (hyperlocal)</option>
                    </select>
                  </div>
                )}

                <Button type="button" size="lg" className="w-full" onClick={handleContinue}>
                  Continue to Security
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Create Password *
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full rounded-lg border border-input bg-white px-3.5 py-2.5 pr-10 text-sm text-foreground dark:bg-[#162A30]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-border bg-white p-3.5 text-xs text-muted-foreground dark:bg-[#162A30]">
                  <input
                    type="checkbox"
                    checked={form.acceptedTerms}
                    onChange={(e) => updateField('acceptedTerms', e.target.checked)}
                    className="mt-0.5 rounded accent-[#29505B]"
                  />
                  <span>
                    I confirm all details are accurate and agree to Share Dish’s{' '}
                    <strong className="text-foreground">Food Safety Guidelines</strong> and{' '}
                    <strong className="text-foreground">Terms of Service</strong>.
                  </span>
                </label>

                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="flex-1"
                    onClick={() => setStep(1)}
                  >
                    Back
                  </Button>
                  <Button type="submit" size="lg" className="flex-[2]" loading={submitting}>
                    <ShieldCheck className="h-4 w-4" />
                    Create {meta.short} Account
                  </Button>
                </div>
              </>
            )}
          </form>
          )}

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Already have an account?{' '}
            <Link to={`/auth/${role}/login`} className="font-semibold text-[#BC6C29] hover:underline">
              Sign in to {meta.short} Portal
            </Link>
          </p>
        </div>
      </div>
    </PageTransition>
  );
};
