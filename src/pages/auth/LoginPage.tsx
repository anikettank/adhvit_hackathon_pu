/**
 * Role-aware split-screen Login page rendered at "/login".
 * Supports ?role=provider|ngo|volunteer|admin to tailor the portal experience,
 * email/password validation (React Hook Form + Zod), Google OAuth, and quick demo access.
 */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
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
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { oauthService } from '@/services/external/oauthService';
import { UserRole } from '@/types';
import { cn } from '@/utils/cn';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

const ROLE_META: Record<
  UserRole,
  {
    label: string;
    short: string;
    org: string;
    email: string;
    headline: string;
    subtitle: string;
    bullets: string[];
    icon: React.ElementType;
  }
> = {
  provider: {
    label: 'Food Provider Portal',
    short: 'Provider',
    org: 'The Green Leaf Bistro',
    email: 'provider@foodbridge.demo',
    headline: 'Donate Surplus Kitchen Meals in Under 90 Seconds.',
    subtitle:
      'Manage active food listings, review NGO reservation requests, and confirm volunteer QR handovers.',
    bullets: [
      'AI-assisted food listing & portion estimation',
      'Real-time reservation approvals & handover QR',
      'Downloadable donation & waste-avoidance reports',
    ],
    icon: UtensilsCrossed,
  },
  ngo: {
    label: 'NGO & Shelter Portal',
    short: 'NGO / Shelter',
    org: 'HopeHands Kitchen',
    email: 'ngo@foodbridge.demo',
    headline: 'Discover Nearby Surplus Food & Coordinate Safe Intake.',
    subtitle:
      'Browse live OpenStreetMap listings, claim exact portions for your shelter, and track incoming pickups.',
    bullets: [
      'GPS distance sorting & OSRM route previews',
      'Partial batch reservations matched to storage capacity',
      'Live volunteer tracking & delivery confirmation',
    ],
    icon: HeartHandshake,
  },
  volunteer: {
    label: 'Volunteer Fleet Portal',
    short: 'Volunteer',
    org: 'Rohan Kulkarni',
    email: 'volunteer@foodbridge.demo',
    headline: 'Pick Up Surplus Batches & Deliver Hope Across Your City.',
    subtitle:
      'View nearby pickup opportunities, follow turn-by-turn road routes, and verify handovers with QR codes.',
    bullets: [
      'Mobile-first active pickup & route preview',
      'One-tap GPS location & deadline alerts',
      'Verified contribution hours & delivery history',
    ],
    icon: Truck,
  },
  admin: {
    label: 'Operations & Admin Control',
    short: 'Admin',
    org: 'Operations Centre',
    email: 'admin@foodbridge.demo',
    headline: 'Oversee Safety, Verification & City-Wide Redistribution.',
    subtitle:
      'Verify partner kitchens and NGOs, monitor active pickups, audit safety logs, and track platform impact.',
    bullets: [
      'Organisation verification & compliance queue',
      'Live pickup monitoring & dispute resolution',
      'Audit logs & ecosystem-wide impact telemetry',
    ],
    icon: ShieldCheck,
  },
};

export const LoginPage: React.FC<{ fixedRole?: UserRole }> = ({ fixedRole }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramRole = (fixedRole || searchParams.get('role')) as UserRole | null;
  const redirectPath = searchParams.get('redirect');
  const [activeRole, setActiveRole] = useState<UserRole>(
    paramRole && ROLE_META[paramRole] ? paramRole : 'provider'
  );
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { loginAsDemo, loginWithCredentials } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const meta = ROLE_META[activeRole];

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: meta.email, password: 'password123', rememberMe: true },
  });

  useEffect(() => {
    const nextRole = fixedRole || (searchParams.get('role') as UserRole | null);
    if (nextRole && ROLE_META[nextRole]) {
      setActiveRole(nextRole);
      setValue('email', ROLE_META[nextRole].email);
    }
  }, [fixedRole, searchParams, setValue]);

  const handleSelectRoleTab = (role: UserRole) => {
    setAuthError('');
    setActiveRole(role);
    setValue('email', ROLE_META[role].email);
    if (fixedRole) {
      navigate(role === 'admin' ? '/admin/login' : `/auth/${role}/login`);
    } else {
      setSearchParams({ role });
    }
  };

  const onSubmit = async (data: LoginValues) => {
    setAuthError('');
    const result = await loginWithCredentials(data.email, activeRole, data.password);
    if (result.user) {
      toast({
        title: `Welcome back, ${result.user.name}`,
        description: `Signed in to ${ROLE_META[result.user.role].label}`,
        type: 'success',
      });
      navigate(redirectPath || `/${result.user.role}`);
    } else {
      const msg = result.error || 'Invalid email or password.';
      setAuthError(msg);
      toast({
        title: 'Sign in failed',
        description: msg,
        type: 'error',
      });
    }
  };

  const handleDemoLogin = (role: UserRole) => {
    const user = loginAsDemo(role);
    toast({
      title: `Signed in as ${user.name}`,
      description: `Opened ${ROLE_META[role].label}`,
      type: 'success',
    });
    navigate(redirectPath || `/${role}`);
  };

  return (
    <PageTransition className="flex min-h-screen bg-[#FAF7F2] dark:bg-[#0F1E23]">
      {/* Role-Aware Left Brand Panel */}
      <div className="hidden w-5/12 flex-col justify-between bg-[#29505B] p-12 text-[#FAF7F2] dark:bg-[#13252B] lg:flex">
        <Logo to="/" variant="light" showTagline />

        <div className="space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#D8E1E3]">
            <meta.icon className="h-3.5 w-3.5 text-[#BC6C29]" />
            {meta.label}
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
          <span>New to Share Dish?</span>
          <Link
            to={activeRole === 'admin' ? '/auth/provider/register' : `/auth/${activeRole}/register`}
            className="font-bold text-[#BC6C29] hover:underline"
          >
            Register as {meta.short} →
          </Link>
        </div>
      </div>

      {/* Right Sign-In Workspace */}
      <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Logo to="/" />
          </div>

          {/* Role Portal Switcher */}
          <div className="mb-6 grid grid-cols-4 gap-1.5 rounded-xl border border-border bg-white p-1 dark:bg-[#162A30]">
            {(Object.keys(ROLE_META) as UserRole[]).map((role) => {
              const Icon = ROLE_META[role].icon;
              const isSelected = activeRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleSelectRoleTab(role)}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[11px] font-semibold transition',
                    isSelected
                      ? 'bg-[#29505B] text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{ROLE_META[role].short}</span>
                </button>
              );
            })}
          </div>

          <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            {meta.label}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Don’t have a {meta.short.toLowerCase()} account?{' '}
            <Link
              to={activeRole === 'admin' ? '/auth/provider/register' : `/auth/${activeRole}/register`}
              className="font-semibold text-[#BC6C29] hover:underline"
            >
              Create one here
            </Link>
          </p>

          {authError && (
            <div className="mt-4 rounded-xl border border-[#BC6C29]/40 bg-[#BC6C29]/10 px-4 py-2.5 text-xs font-medium text-[#BC6C29]">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email
              </label>
              <input
                {...register('email')}
                type="email"
                className="mt-1.5 w-full rounded-lg border border-input bg-white px-3.5 py-2.5 text-sm text-foreground dark:bg-[#162A30]"
                placeholder="you@example.com"
              />
              {errors.email && <p className="mt-1 text-xs text-coral-dark">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Password
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    const email = getValues('email')?.trim();
                    if (!email || !email.includes('@')) {
                      toast({
                        title: 'Enter your email first',
                        description: 'Type your registered email above to receive a reset link.',
                        type: 'warning',
                      });
                      return;
                    }
                    if (isSupabaseConfigured && supabase) {
                      const { error } = await supabase.auth.resetPasswordForEmail(email, {
                        redirectTo: `${window.location.origin}/login`,
                      });
                      toast({
                        title: error ? 'Reset failed' : 'Password reset email sent',
                        description: error
                          ? error.message
                          : `Check ${email} for your Share Dish password reset link.`,
                        type: error ? 'error' : 'success',
                      });
                    } else {
                      toast({
                        title: 'Supabase not configured',
                        description: 'Configure Supabase Auth to send password reset emails.',
                        type: 'info',
                      });
                    }
                  }}
                  className="text-xs font-medium text-[#BC6C29] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  className="w-full rounded-lg border border-input bg-white px-3.5 py-2.5 pr-10 text-sm text-foreground dark:bg-[#162A30]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-coral-dark">{errors.password.message}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input type="checkbox" {...register('rememberMe')} className="rounded accent-[#29505B]" />
              Remember me on this device
            </label>

            <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
              Sign In to {meta.short} Portal
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              size="md"
              onClick={async () => {
                const res = await oauthService.signInWithGoogle();
                if (!res.ok) {
                  toast({
                    title: 'Google OAuth',
                    description: res.message,
                    type: 'info',
                  });
                }
              }}
            >
              Continue with Google (OAuth)
            </Button>
          </form>

          <div className="mt-8 border-t border-border pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Instant Portal Access
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {(Object.keys(ROLE_META) as UserRole[]).map((role) => {
                const item = ROLE_META[role];
                const Icon = item.icon;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleDemoLogin(role)}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border p-3 text-left transition hover:border-[#BC6C29]',
                      activeRole === role
                        ? 'border-[#BC6C29] bg-white shadow-sm dark:bg-[#162A30]'
                        : 'border-border bg-white/70 dark:bg-[#162A30]/70'
                    )}
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#29505B]/10 text-[#29505B] dark:bg-white/10 dark:text-[#D8E1E3]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">{item.short}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{item.org}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
