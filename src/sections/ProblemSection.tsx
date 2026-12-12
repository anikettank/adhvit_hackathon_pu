import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { GlassCard, Section } from '@/components/scrolly/Section';
import { CountUp } from '@/components/scrolly/CountUp';
import { Reveal } from '@/components/scrolly/Reveal';
import { useApp } from '@/context/AppContext';

const PROBLEM_STATS = [
  { label: 'Meals Redistributed', value: 48620, suffix: '+' },
  { label: 'Edible Food Rescued', value: 19450, suffix: ' kg' },
  { label: 'Verified Kitchen & NGO Partners', value: 142, suffix: '' },
  { label: 'Completed Handovers', value: 3890, suffix: '' },
];

export const ProblemSection: React.FC = () => {
  const { theme } = useApp();
  const targetRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start end', 'end start'],
  });

  const bgShift = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    theme === 'dark'
      ? ['#0F1E23', '#152A31', '#0F1E23']
      : ['#D8E1E3', '#ECF1F2', '#D8E1E3']
  );
  const glowScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.85, 1.15, 0.9]);

  return (
    <Section id="problem" className="border-t border-[#29505B]/15 py-16 dark:border-white/10 lg:py-0">
      <motion.div
        ref={targetRef}
        style={prefersReduced ? undefined : { backgroundColor: bgShift }}
        className="relative bg-[#E6ECEE] dark:bg-[#13252B] lg:min-h-[135vh]"
      >
        <div className="mx-auto flex max-w-7xl flex-col justify-center px-4 py-12 sm:px-6 lg:sticky lg:top-0 lg:min-h-screen lg:px-8">
          <motion.div
            aria-hidden="true"
            style={prefersReduced ? undefined : { scale: glowScale }}
            className="pointer-events-none absolute right-10 top-1/3 h-72 w-72 rounded-full bg-[#BC6C29]/12 blur-[100px]"
          />

          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-6">
              <Reveal>
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#BC6C29]">
                  01 / Why Share Dish Matters
                </span>
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="font-display text-3xl font-bold text-[#29505B] dark:text-[#D8E1E3] sm:text-5xl">
                  Tonnes of fresh meals perish while shelters wait kilometers away.
                </h2>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="text-base leading-relaxed text-[#29505B]/80 dark:text-[#D8E1E3]/80">
                  Without real-time coordination, banquet halls and campus canteens discard
                  unserved food before local NGOs ever know it exists. Scroll down to watch how
                  every surplus meal moves from kitchen to table.
                </p>
              </Reveal>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {PROBLEM_STATS.map((stat, idx) => (
                <Reveal key={stat.label} delay={idx * 0.08}>
                  <GlassCard glow className="p-6">
                    <p className="font-display text-3xl font-bold text-[#29505B] dark:text-[#D8E1E3] sm:text-4xl">
                      <CountUp
                        value={stat.value}
                        suffix={stat.suffix}
                        className="text-[#BC6C29]"
                      />
                    </p>
                    <p className="mt-2 text-xs font-semibold text-[#29505B]/75 dark:text-[#D8E1E3]/75">
                      {stat.label}
                    </p>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </Section>
  );
};
