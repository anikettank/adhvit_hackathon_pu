import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, HeartHandshake, Leaf, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { GlassCard, Section } from '@/components/scrolly/Section';
import { SplitText } from '@/components/scrolly/Reveal';
import { MagneticButton } from '@/components/scrolly/MagneticButton';
import { UserRole } from '@/types';

interface HeroSectionProps {
  onQuickRole: (role: UserRole) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onQuickRole }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 65]);
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <Section className="relative flex min-h-[100svh] items-center justify-center bg-[#D8E1E3] pt-20 pb-16 text-[#1D2C31] dark:bg-[#0F1E23] dark:text-[#D8E1E3]">
      <div ref={containerRef} className="relative w-full">
        {/* Ambient Boho Chic Gradient Blobs */}
        <motion.div
          aria-hidden="true"
          style={prefersReduced ? undefined : { scale: bgScale }}
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -left-24 -top-24 h-[480px] w-[480px] rounded-full bg-[#BC6C29]/15 blur-[110px]" />
          <div className="absolute -right-20 top-1/4 h-[440px] w-[440px] rounded-full bg-[#29505B]/15 blur-[110px]" />
          <div className="absolute inset-0 grain-overlay opacity-50" />
        </motion.div>

        <motion.div
          style={prefersReduced ? undefined : { opacity }}
          className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8"
        >
          <motion.div
            style={prefersReduced ? undefined : { y: textY }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#29505B]/20 bg-white/75 px-4 py-1.5 text-xs font-semibold text-[#29505B] shadow-subtle backdrop-blur-md dark:border-white/15 dark:bg-[#162A30]/80 dark:text-[#D8E1E3]">
              <Sparkles className="h-3.5 w-3.5 text-[#BC6C29]" />
              Zero Waste • SDG 1 &amp; SDG 2 Community Food Rescue
            </div>

            <h1 className="font-display text-4xl font-bold tracking-tight text-[#29505B] dark:text-[#D8E1E3] sm:text-6xl lg:text-[4.25rem] lg:leading-[1.05]">
              <SplitText
                text="Share Surplus Meals. Nourish Communities."
                highlightWords={['Surplus', 'Nourish']}
              />
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#29505B]/80 dark:text-[#D8E1E3]/80 sm:text-lg">
              Share Dish connects restaurants, hostels, and event kitchens with nearby NGOs,
              community shelters, and volunteer drivers—turning extra food into hope on a live map.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <MagneticButton onClick={() => onQuickRole('provider')}>
                Donate Surplus Food
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
              <MagneticButton variant="glass" onClick={() => onQuickRole('ngo')}>
                <MapPin className="h-4 w-4 text-[#BC6C29]" />
                Join as NGO
              </MagneticButton>
              <button
                type="button"
                onClick={() => onQuickRole('volunteer')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#29505B]/25 px-4 py-2.5 text-sm font-semibold text-[#29505B] transition hover:border-[#BC6C29] hover:text-[#BC6C29] dark:border-white/20 dark:text-[#D8E1E3]"
              >
                Become a Volunteer →
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-semibold text-[#29505B]/75 dark:text-[#D8E1E3]/75">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#BC6C29]" />
                Verified NGOs &amp; Safety Checks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HeartHandshake className="h-4 w-4 text-[#29505B]" />
                Partial Batch Claims
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Leaf className="h-4 w-4 text-[#BC6C29]" />
                Compost &amp; Recycling Partners
              </span>
            </div>
          </motion.div>

          {/* Parallax SpoonShare-style Live Sharing Card */}
          <motion.div
            style={prefersReduced ? undefined : { y: cardY }}
            className="lg:col-span-5"
          >
            <GlassCard glow className="relative overflow-hidden p-6">
              <div className="flex items-center justify-between text-xs text-[#29505B]/70 dark:text-[#D8E1E3]/70">
                <span className="inline-flex items-center gap-2 font-mono font-bold uppercase tracking-wider text-[#BC6C29]">
                  <span className="h-2 w-2 rounded-full bg-[#BC6C29] animate-pulse" />
                  Live Sharing Feed
                </span>
                <span className="font-medium">Active Network • 2.4 km</span>
              </div>

              <div className="my-5 rounded-xl border border-[#29505B]/15 bg-[#D8E1E3]/55 p-4 dark:border-white/10 dark:bg-[#0F1E23]/75">
                <svg viewBox="0 0 360 160" className="h-36 w-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="routeGradLight" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#BC6C29" />
                      <stop offset="100%" stopColor="#29505B" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M36 118 Q 130 22, 185 84 T 324 44"
                    fill="none"
                    stroke="url(#routeGradLight)"
                    strokeWidth="3.5"
                    strokeDasharray="6 6"
                  />
                  <circle cx="36" cy="118" r="11" fill="#BC6C29" fillOpacity="0.22" />
                  <circle cx="36" cy="118" r="5.5" fill="#BC6C29" />
                  <circle cx="185" cy="84" r="11" fill="#29505B" fillOpacity="0.18" />
                  <circle cx="185" cy="84" r="5.5" fill="#29505B" />
                  <circle cx="324" cy="44" r="12" fill="#29505B" fillOpacity="0.22" />
                  <circle cx="324" cy="44" r="6" fill="#29505B" />
                  <text x="16" y="144" fill="#29505B" fontSize="11" fontWeight="600" fontFamily="sans-serif">
                    Donor Kitchen
                  </text>
                  <text x="158" y="112" fill="#BC6C29" fontSize="11" fontWeight="700" fontFamily="sans-serif">
                    QR Pickup
                  </text>
                  <text x="282" y="24" fill="#29505B" fontSize="11" fontWeight="600" fontFamily="sans-serif">
                    NGO Shelter
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-[#29505B]/10 bg-[#D8E1E3]/45 p-3 dark:border-white/10 dark:bg-[#0F1E23]/60">
                  <p className="text-[#29505B]/70 dark:text-[#D8E1E3]/70">Fresh Surplus</p>
                  <p className="mt-1 font-display text-lg font-bold text-[#29505B] dark:text-[#D8E1E3]">75 Portions</p>
                </div>
                <div className="rounded-xl border border-[#BC6C29]/20 bg-[#BC6C29]/10 p-3 dark:bg-[#BC6C29]/20">
                  <p className="text-[#29505B]/70 dark:text-[#D8E1E3]/75">Pickup Window</p>
                  <p className="mt-1 font-display text-lg font-bold text-[#BC6C29]">3.5 hrs left</p>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </motion.div>

        {/* Scroll Cue */}
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() =>
              document.getElementById('problem')?.scrollIntoView({ behavior: 'smooth' })
            }
            aria-label="Scroll to story"
            className="inline-flex flex-col items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#29505B]/70 transition hover:text-[#BC6C29] dark:text-[#D8E1E3]/70"
          >
            <span>Scroll to explore</span>
            <ArrowDown className="h-4 w-4 animate-bounce text-[#BC6C29]" />
          </button>
        </div>
      </div>
    </Section>
  );
};
