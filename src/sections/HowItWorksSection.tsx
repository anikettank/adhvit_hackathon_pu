import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { MapPin, QrCode, Recycle, Sparkles, Truck, UtensilsCrossed } from 'lucide-react';
import { GlassCard, Section } from '@/components/scrolly/Section';
import { cn } from '@/utils/cn';

const STEPS = [
  {
    step: '01',
    title: 'Donors post surplus in 90 seconds',
    desc: 'Restaurants, hostels, and event organisers log surplus portions with AI-assisted descriptions, safety checks, and pickup windows.',
    icon: UtensilsCrossed,
    badge: 'AI-Assisted Draft',
    metric: '90 sec listing',
  },
  {
    step: '02',
    title: 'NGOs discover & claim on live map',
    desc: 'Verified shelters browse nearby food availability within a 10 km radius and reserve exact portions matching their capacity.',
    icon: MapPin,
    badge: 'Live Sharing Map',
    metric: 'Partial reservations',
  },
  {
    step: '03',
    title: 'Volunteers deliver & recycle surplus',
    desc: 'Volunteer riders verify kitchen handovers via QR scan, deliver to shelters, and route inedible scraps to compost partners.',
    icon: Truck,
    badge: 'QR + Zero Landfill',
    metric: '18 min avg transit',
  },
];

export const HowItWorksSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const manualLockUntilRef = useRef<number>(0);
  const prefersReduced = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (prefersReduced || Date.now() < manualLockUntilRef.current) return;
    if (latest < 0.34) setActiveStep(0);
    else if (latest < 0.68) setActiveStep(1);
    else setActiveStep(2);
  });

  const handleSelectStep = (idx: number) => {
    manualLockUntilRef.current = Date.now() + 2500;
    setActiveStep(idx);
  };

  const current = STEPS[activeStep];
  const ActiveIcon = current.icon;

  return (
    <Section id="how-it-works" className="border-y border-[#29505B]/15 bg-[#D8E1E3] dark:border-white/10 dark:bg-[#0F1E23]">
      <div ref={containerRef} className="relative lg:h-[210vh]">
        <div className="mx-auto flex max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:sticky lg:top-0 lg:h-screen lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#BC6C29]">
              02 / Scroll-Driven Workflow
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#29505B] dark:text-[#D8E1E3] sm:text-5xl">
              From Kitchen Bay to Community Table.
            </h2>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              {STEPS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeStep === idx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => handleSelectStep(idx)}
                    className={cn(
                      'w-full rounded-2xl border p-5 text-left transition-all duration-300',
                      isActive
                        ? 'border-[#BC6C29] bg-white shadow-card dark:bg-[#1D3740]'
                        : 'border-[#29505B]/15 bg-white/50 opacity-75 hover:opacity-100 dark:border-white/10 dark:bg-[#162A30]/70'
                    )}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'flex h-10 w-10 items-center justify-center rounded-xl transition-colors',
                            isActive
                              ? 'bg-[#BC6C29] text-white'
                              : 'bg-[#29505B]/10 text-[#29505B] dark:bg-white/10 dark:text-[#D8E1E3]'
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="font-display text-lg font-bold text-[#29505B] dark:text-[#D8E1E3]">
                          {item.title}
                        </h3>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#BC6C29]">{item.step}</span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#29505B]/80 dark:text-[#D8E1E3]/80">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-6">
              <GlassCard glow className="p-8">
                <motion.div
                  key={current.step}
                  initial={prefersReduced ? undefined : { opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#BC6C29]/15 px-3 py-1 text-xs font-semibold text-[#BC6C29]">
                      <Sparkles className="h-3.5 w-3.5" />
                      {current.badge}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#29505B]/70 dark:text-[#D8E1E3]/70">
                      {current.metric}
                    </span>
                  </div>

                  <div className="flex h-48 items-center justify-center rounded-2xl border border-[#29505B]/15 bg-[#D8E1E3]/55 dark:border-white/10 dark:bg-[#0F1E23]/75">
                    <div className="flex flex-col items-center gap-3 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#29505B] text-[#D8E1E3] shadow-card">
                        <ActiveIcon className="h-8 w-8" />
                      </div>
                      <p className="font-display text-xl font-bold text-[#29505B] dark:text-[#D8E1E3]">
                        Step {current.step} Active
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#29505B]/75 dark:text-[#D8E1E3]/75">
                        {activeStep === 2 ? (
                          <Recycle className="h-3.5 w-3.5 text-[#BC6C29]" />
                        ) : (
                          <QrCode className="h-3.5 w-3.5 text-[#BC6C29]" />
                        )}
                        Verified &amp; Sustainable Handoff
                      </p>
                    </div>
                  </div>
                </motion.div>
              </GlassCard>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
};
