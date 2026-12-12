import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { GlassCard, Section } from '@/components/scrolly/Section';
import { Reveal } from '@/components/scrolly/Reveal';

const STORIES = [
  {
    quote:
      'Listing our banquet surplus takes under two minutes. Knowing 120 meals reached a nearby shelter the same evening transformed how our kitchen operates.',
    author: 'Chef Aarav Mehta',
    role: 'The Green Leaf Bistro • Food Provider',
  },
  {
    quote:
      'Partial reservations let us claim the exact portions our shelter can store safely. The volunteer QR handover makes every delivery accountable.',
    author: 'Priya Nair',
    role: 'HopeHands Community Kitchen • NGO Partner',
  },
  {
    quote:
      'The mobile active-pickup view gives me clear kitchen gate instructions, route distance, and instant QR verification right on my phone.',
    author: 'Rohan Kulkarni',
    role: 'Share Dish Volunteer Driver',
  },
];

export const StoriesSection: React.FC = () => {
  const [index, setIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  const next = () => setIndex((i) => (i + 1) % STORIES.length);
  const prev = () => setIndex((i) => (i - 1 + STORIES.length) % STORIES.length);

  return (
    <Section className="border-t border-[#29505B]/15 bg-[#D8E1E3] py-24 dark:border-white/10 dark:bg-[#0F1E23]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Reveal>
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#BC6C29]">
              06 / Community Stories
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#29505B] dark:text-[#D8E1E3] sm:text-4xl">
              Voices Across Kitchens &amp; Shelters
            </h2>
          </Reveal>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous story"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#29505B]/20 bg-white/80 text-[#29505B] transition hover:border-[#BC6C29] dark:border-white/15 dark:bg-[#162A30] dark:text-[#D8E1E3]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next story"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#29505B]/20 bg-white/80 text-[#29505B] transition hover:border-[#BC6C29] dark:border-white/15 dark:bg-[#162A30] dark:text-[#D8E1E3]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-10">
          <GlassCard glow className="p-8 sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={prefersReduced ? undefined : { opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, x: -18 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <Quote className="h-8 w-8 text-[#BC6C29]/60" />
                <p className="font-display text-xl leading-relaxed text-[#29505B] dark:text-[#D8E1E3] sm:text-2xl">
                  “{STORIES[index].quote}”
                </p>
                <div className="border-t border-[#29505B]/15 pt-4 dark:border-white/10">
                  <p className="font-display text-base font-bold text-[#29505B] dark:text-[#D8E1E3]">
                    {STORIES[index].author}
                  </p>
                  <p className="text-xs font-semibold text-[#BC6C29]">{STORIES[index].role}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </GlassCard>
        </div>
      </div>
    </Section>
  );
};
