/**
 * Public scrollytelling landing page rendered at "/".
 * Combines Lenis smooth scrolling with 8 scroll-linked sections (Hero, Problem, How It Works,
 * Live Map, Impact Charts, Role Portals, Stories, and Final CTA).
 */
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import Lenis from 'lenis';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import { HeroSection } from '@/sections/HeroSection';
import { ProblemSection } from '@/sections/ProblemSection';
import { HowItWorksSection } from '@/sections/HowItWorksSection';
import { LiveMapSection } from '@/sections/LiveMapSection';
import { ImpactChartsSection } from '@/sections/ImpactChartsSection';
import { RolesSection } from '@/sections/RolesSection';
import { StoriesSection } from '@/sections/StoriesSection';
import { FinalCtaSection } from '@/sections/FinalCtaSection';

export const LandingPage: React.FC = () => {
  const { currentUser, listings, organisations } = useApp();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReduced]);

  const handleQuickRole = (role: UserRole) => {
    if (currentUser && currentUser.role === role) {
      navigate(role === 'provider' ? '/provider/create' : role === 'ngo' ? '/ngo/discover' : `/${role}`);
      return;
    }
    navigate(role === 'admin' ? '/admin/login' : `/auth/${role}/login`);
  };

  return (
    <div className="bg-[#D8E1E3] text-[#1D2C31] dark:bg-[#0F1E23] dark:text-[#D8E1E3]">
      <HeroSection onQuickRole={handleQuickRole} />
      <ProblemSection />
      <HowItWorksSection />
      <LiveMapSection
        listings={listings}
        organisations={organisations}
        onSelectListing={(id) => {
          if (currentUser?.role === 'ngo') {
            navigate(`/ngo/food/${id}`);
          } else {
            navigate(`/auth/ngo/login?redirect=${encodeURIComponent(`/ngo/food/${id}`)}`);
          }
        }}
        onOpenPortal={() => navigate('/for-ngos')}
      />
      <ImpactChartsSection />
      <RolesSection />
      <StoriesSection />
      <FinalCtaSection />
    </div>
  );
};
