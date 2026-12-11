/**
 * Login page rendered at "/login".
 * Provides email/password validation (React Hook Form + Zod) and 1-click demo login cards
 * to jump directly into Provider, NGO, Volunteer, or Admin dashboards.
 */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, HeartHandshake, ShieldCheck, Truck, UtensilsCrossed } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/common/Button';
import { PageTransition } from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { oauthService } from '@/services/external/oauthService';
import { UserRole } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;

const DEMO_ROLES: { role: UserRole; label: string; desc: string; icon: React.ElementType }[] = [
  { role: 'provider', label: 'Food Provider', desc: 'The Green Leaf Bistro', icon: UtensilsCrossed },
  { role: 'ngo', label: 'NGO / Receiver', desc: 'HopeHands Kitchen', icon: HeartHandshake },
  { role: 'volunteer', label: 'Volunteer', desc: 'Rohan Kulkarni', icon: Truck },
  { role: 'admin', label: 'Platform Admin', desc: 'Operations Centre', icon: ShieldCheck },
];

export const LoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { loginAsDemo, loginWithCredentials } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: 'provider@foodbridge.demo', password: 'password123', rememberMe: true },
  });

  const onSubmit = async (data: LoginValues) => {
    const user = await loginWithCredentials(data.email, undefined, data.password);
    if (user) {
      toast({
        title: `Welcome back, ${user.name}`,
        description: `Signed in as ${user.role.toUpperCase()}`,
        type: 'success',
      });
      navigate(`/${user.role}`);
    }
  };

  const handleDemoLogin = (role: UserRole) => {
    const user = loginAsDemo(role);
    toast({
      title: `Demo session active: ${user.name}`,
      description: `Switched to ${role.toUpperCase()} dashboard`,
      type: 'success',
    });
    navigate(`/${role}`);
  };

  return (
    <PageTransition className="flex min-h-screen bg-ivory dark:bg-background">
      <div className="hidden w-5/12 flex-col justify-between bg-forest p-12 text-ivory lg:flex">
        <Logo to="/" variant="light" showTagline />
        <div className="space-y-6">
          <h1 className="font-heading text-4xl font-extrabold leading-tight">
            Coordinate Surplus Food Rescue With Confidence.
          </h1>
          <p className="text-sm leading-relaxed text-mint/80">
            Access your role-specific workspace to post surplus meals, reserve portions for
            shelters, verify QR handovers, or monitor city-wide impact.
          </p>
        </div>
        <div className="rounded-2xl border border-forest-800 bg-forest-900/70 p-5 text-xs text-mint/80">
          <p className="font-semibold text-mint">Hackathon Prototype Notice</p>
          <p className="mt-1">
            Use the one-click role cards on the right to explore all 4 dashboards immediately.
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-8 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo to="/" />
          </div>

          <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
            Sign in to FoodBridge
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Don’t have an account?{' '}
            <Link to="/register" className="font-semibold text-emerald hover:underline">
              Create one here
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email
              </label>
              <input
                {...register('email')}
                type="email"
                className="mt-1.5 w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-sm"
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
                  onClick={() =>
                    toast({
                      title: 'Password reset link (Demo)',
                      description: 'Use any password (6+ chars) or one-click demo login below.',
                      type: 'info',
                    })
                  }
                  className="text-xs font-medium text-emerald hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  className="w-full rounded-lg border border-input bg-card px-3.5 py-2.5 pr-10 text-sm"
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
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="h-4 w-4 rounded border-input accent-forest"
              />
              Remember me on this device
            </label>

            <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
              Sign In
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={async () => {
                const res = await oauthService.signInWithGoogle();
                toast({
                  title: res.ok ? 'Google OAuth' : 'Google OAuth Setup Needed',
                  description: res.message,
                  type: res.ok ? 'info' : 'warning',
                });
              }}
            >
              Continue with Google (OAuth)
            </Button>
          </form>

          <div className="mt-8 border-t border-border pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quick Role-Aware Demo Login
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {DEMO_ROLES.map((item) => (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => handleDemoLogin(item.role)}
                  className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3 text-left transition hover:border-emerald hover:bg-mint/30"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mint text-forest">
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground">{item.label}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{item.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
