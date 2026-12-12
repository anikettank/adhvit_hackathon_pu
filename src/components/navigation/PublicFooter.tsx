import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Mail, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/common/Logo';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="border-t border-[#29505B]/20 bg-[#29505B] text-[#D8E1E3] dark:border-white/10 dark:bg-[#0B161A]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo to="/" variant="light" showTagline />
            <p className="text-sm leading-relaxed text-[#D8E1E3]/80">
              Coordinating surplus edible food from restaurants, hotels, and canteens to verified
              NGOs and community shelters with speed and food-safety accountability.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#BC6C29]/40 bg-[#1B363E] px-3 py-1 text-xs text-[#D8E1E3]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#BC6C29]" />
              Verified Food Rescue Network
            </div>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#D8E1E3]">
              Portals
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D8E1E3]/75">
              <li>
                <Link to="/for-providers" className="transition hover:text-white">
                  For Food Providers
                </Link>
              </li>
              <li>
                <Link to="/for-ngos" className="transition hover:text-white">
                  For NGOs &amp; Shelters
                </Link>
              </li>
              <li>
                <Link to="/for-volunteers" className="transition hover:text-white">
                  For Volunteer Drivers
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="transition hover:text-white">
                  How It Works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#D8E1E3]">
              Governance &amp; Safety
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D8E1E3]/75">
              <li>
                <Link to="/how-it-works" className="transition hover:text-white">
                  Food Safety Guidelines
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  About Share Dish
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-white">
                  Member Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-[#D8E1E3]">
              Connect
            </h4>
            <div className="mt-4 space-y-2.5 text-sm text-[#D8E1E3]/75">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#BC6C29]" />
                hello@sharedish.org
              </p>
              <p className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#BC6C29]" />
                Community Operations Hub
              </p>
            </div>
            <div className="mt-5 flex gap-2.5">
              {['X', 'LinkedIn', 'Instagram'].map((social) => (
                <a
                  key={social}
                  href="#top"
                  onClick={(e) => e.preventDefault()}
                  className="rounded-lg border border-white/15 bg-[#1B363E] px-3 py-1.5 text-xs font-medium text-[#D8E1E3]/80 transition hover:border-[#BC6C29]/50 hover:text-white"
                >
                  {social}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#D8E1E3]/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Share Dish. Good Food. Right Place. Zero Waste.</p>
          <p>Hyperlocal Food Surplus Tracking &amp; Redistribution Platform.</p>
        </div>
      </div>
    </footer>
  );
};
