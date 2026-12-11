import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, Mail, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/common/Logo';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="border-t border-[#29505B]/20 bg-[#29505B] text-[#D8E1E3]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo to="/" variant="light" showTagline />
            <p className="text-sm leading-relaxed text-mint/75">
              Coordinating surplus edible food from restaurants, hotels, and canteens to verified
              NGOs and community shelters with speed and food-safety accountability.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald/30 bg-forest-900 px-3 py-1 text-xs text-mint">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
              Hackathon Prototype • Demo Data
            </div>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-mint">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-mint/75">
              <li>
                <Link to="/about" className="transition hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="transition hover:text-white">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-white">
                  Join FoodBridge
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-mint">
              Governance &amp; Safety
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-mint/75">
              <li>
                <Link to="/how-it-works" className="transition hover:text-white">
                  Food Safety Guidelines
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-white">
                  Demo Role Access
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-mint">
              Connect
            </h4>
            <div className="mt-4 space-y-2.5 text-sm text-mint/75">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald" />
                hello@foodbridge.demo
              </p>
              <p className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-emerald" />
                Bengaluru Operations Hub
              </p>
            </div>
            <div className="mt-5 flex gap-2.5">
              {['X', 'LinkedIn', 'Instagram'].map((social) => (
                <a
                  key={social}
                  href="#top"
                  onClick={(e) => e.preventDefault()}
                  className="rounded-lg border border-forest-800 bg-forest-900 px-3 py-1.5 text-xs font-medium text-mint/80 transition hover:border-emerald/50 hover:text-white"
                >
                  {social}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-forest-800 pt-6 text-xs text-mint/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} FoodBridge. Good Food. Right Place. Zero Waste.</p>
          <p>Built with React, TypeScript, Tailwind CSS, Framer Motion &amp; OpenStreetMap.</p>
        </div>
      </div>
    </footer>
  );
};
