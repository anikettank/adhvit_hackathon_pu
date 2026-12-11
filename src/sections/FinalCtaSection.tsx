import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ShieldCheck, Users } from 'lucide-react';
import { Section } from '@/components/scrolly/Section';
import { Reveal } from '@/components/scrolly/Reveal';
import { MagneticButton } from '@/components/scrolly/MagneticButton';

export const FinalCtaSection: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end end'],
  });

  const glowOpacity = useTransform(scrollYProgress, [0, 1], [0.15, 0.5]);

  return (
    <Section className="relative overflow-hidden border-t border-[#29505B]/15 bg-[#29505B] py-28 text-[#D8E1E3]">
      <div ref={ref} className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          aria-hidden="true"
          style={prefersReduced ? undefined : { opacity: glowOpacity }}
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-80 w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#BC6C29]/45 via-[#D8E1E3]/20 to-[#BC6C29]/30 blur-[110px]"
        />

        <Reveal>
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#D8E1E3]/30 bg-[#D8E1E3]/10 px-4 py-1.5 text-xs font-semibold text-[#D8E1E3]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#BC6C29]" />
            Ready in under 2 minutes
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="mt-6 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Be Part of a Movement That Feeds More and Wastes Less.
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mx-auto mt-5 max-w-2xl text-sm text-[#D8E1E3]/85 sm:text-base">
            Join verified restaurants, community kitchens, and volunteer drivers building a
            zero-waste urban food network.
          </p>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link to="/register?role=provider">
              <MagneticButton>
                Join as a Food Provider
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </Link>
            <Link to="/register?role=ngo">
              <MagneticButton
                variant="glass"
                className="border-[#D8E1E3]/40 bg-white/10 text-white hover:bg-white/20"
              >
                <Users className="h-4 w-4" />
                Join as an NGO
              </MagneticButton>
            </Link>
          </div>
        </Reveal>
      </div>
    </Section>
  );
};
