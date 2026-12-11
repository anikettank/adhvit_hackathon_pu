/**
 * Shared layout wrapper for all public marketing pages ("/", "/about", "/how-it-works", "/contact").
 * Shows the intro loader, top scroll progress bar, desktop custom cursor, sticky navbar, and footer.
 */
import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicNavbar } from '@/components/navigation/PublicNavbar';
import { PublicFooter } from '@/components/navigation/PublicFooter';
import { ScrollProgress } from '@/components/scrolly/ScrollProgress';
import { CustomCursor } from '@/components/scrolly/CustomCursor';
import { IntroLoader } from '@/components/scrolly/IntroLoader';

export const PublicLayout: React.FC = () => {
  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#D8E1E3] text-[#1D2C31]">
      <IntroLoader />
      <ScrollProgress />
      <CustomCursor />
      <PublicNavbar />
      <main className="flex-1 pt-16">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
};
