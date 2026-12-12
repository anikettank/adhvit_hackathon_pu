import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, HeartHandshake, Leaf, ShieldCheck, Target, Users } from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  PageTransition,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from '@/components/animations/MotionPrimitives';

export const AboutPage: React.FC = () => {
  return (
    <PageTransition>
      <section className="border-b border-border bg-ivory py-16 dark:bg-background lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-forest">
                <Leaf className="h-3.5 w-3.5 text-emerald" /> About Share Dish
              </span>
              <h1 className="font-heading text-4xl font-extrabold tracking-tight text-forest dark:text-ivory sm:text-5xl">
                Closing the Last Mile Between Surplus Food and Empty Plates.
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground">
                Every evening, tonnes of freshly prepared, unserved food from hotels, corporate
                canteens, and events go to landfill—often within kilometres of community shelters
                seeking nutritious meals. Share Dish replaces ad-hoc phone calls with structured,
                safety-first logistics.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/register">
                  <Button>
                    Join the Network <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/how-it-works">
                  <Button variant="outline">See How It Works</Button>
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1} className="lg:col-span-6">
              <div className="overflow-hidden rounded-3xl border border-border shadow-elevated">
                <img
                  src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1100&q=80"
                  alt="Community volunteers packing food boxes"
                  className="h-[360px] w-full object-cover"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#BC6C29]">
                Core Principles
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-foreground">
                Built for Real Kitchen Logistics, Not Guesswork.
              </h2>
            </div>
            <div className="divide-y divide-border lg:col-span-8">
              {[
                {
                  num: '01',
                  icon: Target,
                  title: 'Our Mission',
                  desc: 'Make surplus food redistribution as effortless as ordering a delivery—while upholding strict hygiene, temperature, and allergen transparency.',
                },
                {
                  num: '02',
                  icon: Globe2,
                  title: 'Our Vision',
                  desc: 'Cities where zero edible food enters landfills and every verified community kitchen has predictable access to wholesome surplus.',
                },
                {
                  num: '03',
                  icon: ShieldCheck,
                  title: 'Our Approach',
                  desc: 'Combine AI-assisted listing speed, partial batch reservations, and QR-verified volunteer handoffs into one accountable ecosystem.',
                },
              ].map((item) => (
                <div key={item.num} className="grid gap-4 py-7 first:pt-0 last:pb-0 sm:grid-cols-12 sm:items-start">
                  <div className="flex items-center gap-3 sm:col-span-4">
                    <span className="font-mono text-sm font-bold text-[#BC6C29]">{item.num}</span>
                    <item.icon className="h-5 w-5 text-[#29505B] dark:text-[#D8E1E3]" />
                    <h3 className="font-heading text-lg font-bold text-foreground">{item.title}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground sm:col-span-8">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-beige/40 py-20 dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#BC6C29]">
                How the Ecosystem Works
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-foreground">
                Four Interconnected Portals
              </h2>
            </div>
          </ScrollReveal>
          <div className="mt-10 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {[
              { icon: Users, title: 'Food Providers', text: 'Hotels, restaurants, hostels, and event caterers.', to: '/for-providers' },
              { icon: HeartHandshake, title: 'Verified NGOs', text: 'Shelters, food banks, and community kitchens.', to: '/for-ngos' },
              { icon: Leaf, title: 'Volunteer Fleet', text: 'Local riders & drivers with insulated bags.', to: '/for-volunteers' },
              { icon: ShieldCheck, title: 'Operations Admin', text: 'Organisation verification, safety & dispute resolution.', to: '/login?role=admin' },
            ].map((pillar) => (
              <Link
                key={pillar.title}
                to={pillar.to}
                className="flex flex-col justify-between gap-3 px-6 py-5 transition hover:bg-muted/40 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#29505B]/10 text-[#29505B] dark:bg-white/10 dark:text-[#D8E1E3]">
                    <pillar.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-foreground">{pillar.title}</h3>
                    <p className="text-sm text-muted-foreground">{pillar.text}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#BC6C29]">
                  Open Portal <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
