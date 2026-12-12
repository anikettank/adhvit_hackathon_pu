import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, MapPin } from 'lucide-react';
import { FoodMap } from '@/components/maps/FoodMap';
import { Section } from '@/components/scrolly/Section';
import { Reveal } from '@/components/scrolly/Reveal';
import { MagneticButton } from '@/components/scrolly/MagneticButton';
import { FoodListing, Organisation } from '@/types';

interface LiveMapSectionProps {
  listings: FoodListing[];
  organisations: Organisation[];
  onSelectListing: (id: string) => void;
  onOpenPortal: () => void;
}

export const LiveMapSection: React.FC<LiveMapSectionProps> = ({
  listings,
  organisations,
  onSelectListing,
  onOpenPortal,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [0.55, 1]);

  return (
    <Section id="live-map" className="bg-[#EEF2F3] py-24 dark:bg-[#13252B]">
      <div ref={ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <Reveal>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#BC6C29]">
                <MapPin className="h-3.5 w-3.5" /> 03 / Live Sharing Map
              </span>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-display text-3xl font-bold text-[#29505B] dark:text-[#D8E1E3] sm:text-4xl">
                Every surplus kitchen &amp; verified NGO on one live map.
              </h2>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="text-sm leading-relaxed text-[#29505B]/80 dark:text-[#D8E1E3]/80 sm:text-base">
                Share Dish pairs nearby kitchens with shelters within minutes—use your GPS location
                or search any area to preview pickup routes in real time.
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <MagneticButton variant="amber" size="md" onClick={onOpenPortal}>
                Explore NGO Discovery Portal
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </Reveal>
          </div>

          <motion.div
            style={prefersReduced ? undefined : { scale, opacity }}
            className="lg:col-span-7"
          >
            <FoodMap
              listings={listings.filter((l) => l.status === 'active')}
              organisations={organisations}
              heightClass="h-[440px]"
              onSelectListing={onSelectListing}
              showLocationControls={true}
            />
          </motion.div>
        </div>
      </div>
    </Section>
  );
};
