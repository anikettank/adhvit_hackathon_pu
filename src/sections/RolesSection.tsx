import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Building2, HeartHandshake, Truck, UtensilsCrossed } from 'lucide-react';
import { GlassCard, Section } from '@/components/scrolly/Section';
import { Parallax, Reveal } from '@/components/scrolly/Reveal';
import { UserRole } from '@/types';

const ROLES: {
  title: string;
  desc: string;
  cta: string;
  role: UserRole;
  icon: React.ElementType;
  accent: string;
}[] = [
  {
    title: 'Restaurants & Hotels',
    desc: 'Turn end-of-service buffet and kitchen surplus into verified community meals in under 90 seconds.',
    cta: 'Open Provider Portal',
    role: 'provider',
    icon: UtensilsCrossed,
    accent: 'bg-[#BC6C29]/15 text-[#BC6C29]',
  },
  {
    title: 'NGOs & Food Banks',
    desc: 'Discover nearby edible surplus, claim exact portions, and track cold-chain intake in real time.',
    cta: 'Open NGO Portal',
    role: 'ngo',
    icon: HeartHandshake,
    accent: 'bg-[#29505B]/15 text-[#29505B]',
  },
  {
    title: 'Volunteer Drivers',
    desc: 'Accept nearby pickup-to-shelter routes on a mobile-first view with QR handover verification.',
    cta: 'Open Volunteer Portal',
    role: 'volunteer',
    icon: Truck,
    accent: 'bg-[#BC6C29]/15 text-[#BC6C29]',
  },
  {
    title: 'Operations & Admins',
    desc: 'Verify partner kitchens and NGOs, monitor pickups, resolve disputes, and export ESG metrics.',
    cta: 'Open Admin Control',
    role: 'admin',
    icon: Building2,
    accent: 'bg-[#29505B]/15 text-[#29505B]',
  },
];

export const RolesSection: React.FC<{ onQuickRole: (role: UserRole) => void }> = ({
  onQuickRole,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <Section id="providers" className="bg-[#EEF2F3] py-24">
      <div id="ngos" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#BC6C29]">
            05 / Role-Tailored Workspaces
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#29505B] sm:text-5xl">
            Four Dedicated Portals, One Zero-Waste Network.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Parallax key={item.title} offset={idx % 2 === 0 ? 12 : -12}>
                <Reveal delay={idx * 0.08}>
                  <motion.div
                    whileHover={prefersReduced ? undefined : { y: -6 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                    className="h-full"
                  >
                    <GlassCard glow className="flex h-full flex-col justify-between p-6">
                      <div>
                        <div
                          className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${item.accent}`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <h3 className="mt-5 font-display text-xl font-bold text-[#29505B]">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#29505B]/75">{item.desc}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onQuickRole(item.role)}
                        className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#BC6C29] transition hover:text-[#29505B]"
                      >
                        {item.cta} <ArrowRight className="h-4 w-4" />
                      </button>
                    </GlassCard>
                  </motion.div>
                </Reveal>
              </Parallax>
            );
          })}
        </div>
      </div>
    </Section>
  );
};
