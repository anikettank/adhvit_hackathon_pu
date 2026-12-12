/**
 * Dedicated public portal pages for Food Providers (/for-providers),
 * NGOs & Shelters (/for-ngos), and Volunteer Drivers (/for-volunteers).
 * Each role has its own tailored hero, workflow, verification requirements,
 * and direct role-specific Login & Registration entry points.
 */
import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { PageTransition, ScrollReveal } from '@/components/animations/MotionPrimitives';
import { Button } from '@/components/common/Button';
import { UserRole } from '@/types';

type PortalRole = Extract<UserRole, 'provider' | 'ngo' | 'volunteer'>;

interface PortalConfig {
  role: PortalRole;
  badge: string;
  headline: string;
  subheadline: string;
  accentBg: string;
  accentText: string;
  icon: React.ElementType;
  loginLabel: string;
  registerLabel: string;
  highlights: { title: string; desc: string }[];
  steps: string[];
  requirements: string[];
}

const PORTAL_CONFIGS: Record<PortalRole, PortalConfig> = {
  provider: {
    role: 'provider',
    badge: 'Food Provider Portal • Restaurants, Hotels & Caterers',
    headline: 'Turn Daily Kitchen Surplus Into Verified Community Meals.',
    subheadline:
      'List unserved trays, banquet extras, or packaged goods in under 90 seconds with AI-assisted descriptions, safety checklists, and scheduled volunteer pickups.',
    accentBg: 'bg-[#BC6C29]',
    accentText: 'text-[#BC6C29]',
    icon: UtensilsCrossed,
    loginLabel: 'Provider Sign In',
    registerLabel: 'Register as Food Provider',
    highlights: [
      {
        title: 'AI Smart Listing Assistant',
        desc: 'Describe surplus food in plain text and auto-fill portion counts, storage tags, and pickup windows.',
      },
      {
        title: 'Partial & Full Batch Claims',
        desc: 'Multiple verified NGOs can reserve portions from the same batch so nothing goes unclaimed.',
      },
      {
        title: 'Impact & ESG Export',
        desc: 'Download CSV and print-ready donation reports showing meals rescued and estimated waste avoided.',
      },
    ],
    steps: [
      'Register your restaurant, hotel, hostel, or catering kitchen.',
      'Post surplus batch with photo, prep time, and pickup deadline.',
      'Approve NGO reservation & verify volunteer handover via QR code.',
    ],
    requirements: [
      'Organisation name & valid business contact details',
      'Pickup address & operating hours',
      'Food preparation & packaging safety declaration on each listing',
    ],
  },
  ngo: {
    role: 'ngo',
    badge: 'NGO & Shelter Portal • Food Banks & Community Kitchens',
    headline: 'Discover Nearby Edible Surplus & Coordinate Reliable Intake.',
    subheadline:
      'Browse verified kitchens on a live OpenStreetMap, filter by dietary type and distance, reserve exact portions your shelter can store, and track volunteer arrival.',
    accentBg: 'bg-[#29505B]',
    accentText: 'text-[#29505B] dark:text-[#D8E1E3]',
    icon: HeartHandshake,
    loginLabel: 'NGO / Shelter Sign In',
    registerLabel: 'Register as Verified NGO',
    highlights: [
      {
        title: 'Live GPS & Map Discovery',
        desc: 'Locate surplus batches near your shelter with real-time OSRM route distances and deadlines.',
      },
      {
        title: 'Capacity-Matched Reservations',
        desc: 'Claim only the kilograms or meal boxes your cold-chain or kitchen can serve safely.',
      },
      {
        title: 'Live Pickup & QR Tracking',
        desc: 'Track volunteer dispatch from kitchen bay to shelter gate with instant delivery confirmation.',
      },
    ],
    steps: [
      'Register your NGO, shelter, or community kitchen with storage capacity.',
      'Browse nearby surplus listings on the map or discovery feed.',
      'Reserve portions and confirm receipt when the volunteer delivers.',
    ],
    requirements: [
      'Organisation name & NGO / Trust registration number',
      'Shelter delivery address & daily storage capacity (kg)',
      'Primary coordinator phone & email for pickup alerts',
    ],
  },
  volunteer: {
    role: 'volunteer',
    badge: 'Volunteer Fleet Portal • Riders & Community Drivers',
    headline: 'Bridge the Last Mile Between Surplus Kitchens & Shelters.',
    subheadline:
      'Pick up nearby food rescue tasks on a mobile-first dashboard, preview OSRM road routes from kitchen to NGO, and verify every handover with a quick QR scan.',
    accentBg: 'bg-[#BC6C29]',
    accentText: 'text-[#BC6C29]',
    icon: Truck,
    loginLabel: 'Volunteer Sign In',
    registerLabel: 'Join as Volunteer Driver',
    highlights: [
      {
        title: 'Mobile-First Task Feed',
        desc: 'See nearby pickup tasks sorted by urgency, distance, and estimated transit time.',
      },
      {
        title: 'Turn-by-Turn Route Preview',
        desc: 'View pickup and drop pins on OpenStreetMap with live GPS and road distance estimates.',
      },
      {
        title: 'QR Handover Verification',
        desc: 'Scan or enter pickup codes at the kitchen and shelter to log verified deliveries.',
      },
    ],
    steps: [
      'Sign up with your city zone and vehicle/insulated bag details.',
      'Accept an open pickup task that fits your schedule.',
      'Collect from the provider, deliver to the NGO, and log contribution hours.',
    ],
    requirements: [
      'Active phone number & local city / service area',
      'Two-wheeler, car, or van (insulated delivery bag recommended)',
      'Commitment to timely pickup before food deadline',
    ],
  },
};

export const RolePortalPage: React.FC<{ role: PortalRole }> = ({ role }) => {
  const cfg = PORTAL_CONFIGS[role];
  const Icon = cfg.icon;

  return (
    <PageTransition className="bg-[#D8E1E3] text-[#1D2C31] dark:bg-[#0F1E23] dark:text-[#D8E1E3]">
      <section className="border-b border-[#29505B]/15 py-16 dark:border-white/10 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <ScrollReveal className="space-y-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#29505B]/20 bg-white/80 px-4 py-1.5 text-xs font-semibold text-[#29505B] dark:border-white/15 dark:bg-[#162A30] dark:text-[#D8E1E3]">
                <Icon className="h-3.5 w-3.5 text-[#BC6C29]" />
                {cfg.badge}
              </span>
              <h1 className="font-display text-4xl font-bold tracking-tight text-[#29505B] dark:text-[#D8E1E3] sm:text-5xl">
                {cfg.headline}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[#29505B]/80 dark:text-[#D8E1E3]/80">
                {cfg.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to={`/auth/${cfg.role}/register`}>
                  <Button size="lg" className="bg-[#BC6C29] text-white hover:bg-[#A35B20]">
                    {cfg.registerLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to={`/auth/${cfg.role}/login`}>
                  <Button size="lg" variant="outline">
                    {cfg.loginLabel}
                  </Button>
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1} className="lg:col-span-5">
              <div className="rounded-3xl border border-[#29505B]/15 bg-white/85 p-7 shadow-card backdrop-blur-xl dark:border-white/10 dark:bg-[#162A30]">
                <div className="flex items-center gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${cfg.accentBg}`}>
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#29505B] dark:text-[#D8E1E3]">
                      Onboarding Checklist
                    </h2>
                    <p className="text-xs text-[#4B6168] dark:text-[#D8E1E3]/70">
                      Required details for {cfg.role} accounts
                    </p>
                  </div>
                </div>
                <ul className="mt-5 space-y-3">
                  {cfg.requirements.map((req) => (
                    <li key={req} className="flex items-start gap-2.5 text-sm text-[#29505B]/85 dark:text-[#D8E1E3]/85">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#BC6C29]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex items-center justify-between rounded-xl border border-[#29505B]/10 bg-[#D8E1E3]/50 px-4 py-3 text-xs dark:border-white/10 dark:bg-[#0F1E23]">
                  <span className="font-medium text-[#29505B] dark:text-[#D8E1E3]">
                    Already have a {cfg.role} account?
                  </span>
                  <Link
                    to={`/auth/${cfg.role}/login`}
                    className="font-bold text-[#BC6C29] hover:underline"
                  >
                    Sign in →
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="bg-[#EEF2F3] py-16 dark:bg-[#13252B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {cfg.highlights.map((item, idx) => {
              const Icons = [Sparkles, MapPin, QrCode];
              const CardIcon = Icons[idx % Icons.length];
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#29505B]/15 bg-white p-6 shadow-subtle dark:border-white/10 dark:bg-[#162A30]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#BC6C29]/15 text-[#BC6C29]">
                    <CardIcon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#29505B] dark:text-[#D8E1E3]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B6168] dark:text-[#D8E1E3]/75">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-3xl border border-[#29505B]/15 bg-white p-8 dark:border-white/10 dark:bg-[#162A30]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BC6C29]">
              <Clock className="h-4 w-4" /> How It Works For You
            </div>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {cfg.steps.map((step, index) => (
                <div key={step} className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#29505B] text-xs font-bold text-white">
                    0{index + 1}
                  </span>
                  <p className="text-sm font-medium text-[#29505B] dark:text-[#D8E1E3]">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
