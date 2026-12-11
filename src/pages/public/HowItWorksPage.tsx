import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  ClipboardCheck,
  HeartHandshake,
  MapPin,
  QrCode,
  ShieldAlert,
  Sparkles,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PageTransition, ScrollReveal } from '@/components/animations/MotionPrimitives';
import { cn } from '@/utils/cn';

const WORKFLOWS = {
  provider: {
    label: 'Food Providers',
    icon: UtensilsCrossed,
    steps: [
      {
        title: 'Log Surplus with AI Assistant',
        desc: 'Upload a quick photo of your surplus dish. Our AI assistant suggests title, category, and structured description—always editable by your kitchen team.',
        icon: Sparkles,
      },
      {
        title: 'Declare Safety & Pickup Window',
        desc: 'Specify preparation time, storage temperature, allergens, packaging condition, and pickup deadline.',
        icon: ClipboardCheck,
      },
      {
        title: 'Approve Reservations & Handover',
        desc: 'Review incoming NGO requests (including partial quantities), confirm packing, and verify volunteer pickup via QR token.',
        icon: QrCode,
      },
    ],
  },
  ngo: {
    label: 'NGOs & Shelters',
    icon: HeartHandshake,
    steps: [
      {
        title: 'Discover Nearby Food on Map',
        desc: 'Filter surplus listings by distance, dietary type, category, and remaining pickup window.',
        icon: MapPin,
      },
      {
        title: 'Reserve Exact Portions Needed',
        desc: 'Claim partial or full batches based on your shelter capacity and choose platform or internal volunteers.',
        icon: CheckCircle2,
      },
      {
        title: 'Track Delivery & Log Impact',
        desc: 'Follow live pickup status, confirm receipt, and generate monthly impact reports for donors and trustees.',
        icon: Truck,
      },
    ],
  },
  volunteer: {
    label: 'Volunteers',
    icon: Truck,
    steps: [
      {
        title: 'Browse Open Pickup Routes',
        desc: 'View mobile-friendly pickup cards showing distance, food weight, and deadline urgency.',
        icon: MapPin,
      },
      {
        title: 'Scan QR at Provider Kitchen',
        desc: 'Verify food handover at the kitchen gate with the simulated QR scanner before transit.',
        icon: QrCode,
      },
      {
        title: 'Deliver & Complete Handoff',
        desc: 'Drop off at the NGO shelter, mark delivery complete, and build verified contribution stats.',
        icon: CheckCircle2,
      },
    ],
  },
};

export const HowItWorksPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'provider' | 'ngo' | 'volunteer'>('provider');
  const current = WORKFLOWS[activeTab];

  return (
    <PageTransition>
      <section className="border-b border-border bg-ivory py-16 dark:bg-background lg:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <ScrollReveal>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Complete Redistribution Journey
            </span>
            <h1 className="mt-2 font-heading text-4xl font-extrabold text-forest dark:text-ivory sm:text-5xl">
              How FoodBridge Coordinates Every Meal
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              Select a role below to explore the step-by-step workflow, safety checkpoints, and
              handover verification.
            </p>
          </ScrollReveal>

          <div className="mt-10 inline-flex flex-wrap justify-center gap-2 rounded-2xl border border-border bg-card p-1.5 shadow-subtle">
            {(Object.keys(WORKFLOWS) as Array<'provider' | 'ngo' | 'volunteer'>).map((key) => {
              const Icon = WORKFLOWS[key].icon;
              const active = activeTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all',
                    active
                      ? 'bg-forest text-ivory shadow-subtle'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {WORKFLOWS[key].label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-card py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="relative space-y-8"
          >
            {current.steps.map((step, idx) => (
              <div
                key={step.title}
                className="flex flex-col gap-5 rounded-2xl border border-border bg-ivory/60 p-7 dark:bg-muted/25 sm:flex-row sm:items-start"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest text-ivory font-heading font-bold">
                  0{idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <step.icon className="h-5 w-5 text-emerald" />
                    <h2 className="font-heading text-xl font-bold text-foreground">{step.title}</h2>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>

          <div className="mt-14 rounded-2xl border border-amber/40 bg-amber-soft/60 p-6 dark:bg-amber-950/20">
            <div className="flex items-start gap-3.5">
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-amber-dark" />
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Food Safety &amp; AI Disclaimer
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  AI listing assistance only helps structure titles, categories, and descriptions.
                  It never certifies food safety. Every provider must explicitly declare storage
                  temperature, preparation time, packaging integrity, and allergen details.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link to="/register">
              <Button size="lg">Get Started With FoodBridge</Button>
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
