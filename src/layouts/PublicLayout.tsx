import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicNavbar } from '@/components/navigation/PublicNavbar';
import { PublicFooter } from '@/components/navigation/PublicFooter';

export const PublicLayout: React.FC = () => {
  return (
    <div id="top" className="flex min-h-screen flex-col bg-ivory dark:bg-background">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
};
