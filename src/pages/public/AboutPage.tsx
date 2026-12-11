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

const TEAM = [
  {
    name: 'Aniket Sharma',
    role: 'Product & Platform Architecture',
    bio: 'Designs logistics-grade food rescue workflows and real-time matching systems.',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Dr. Kavita Rao',
    role: 'Food Safety & NGO Compliance',
    bio: 'Leads cold-chain guidelines, FSSAI declaration standards, and shelter onboarding.',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Rohan Kulkarni',
    role: 'Volunteer Fleet Operations',
    bio: 'Coordinates last-mile volunteer dispatch, route density, and QR handover protocols.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <PageTransition>
      <section className="border-b border-border bg-ivory py-16 dark:bg-background lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-forest">
                <Leaf className="h-3.5 w-3.5 text-emerald" /> About FoodBridge
              </span>
              <h1 className="font-heading text-4xl font-extrabold tracking-tight text-forest dark:text-ivory sm:text-5xl">
                Closing the Last Mile Between Surplus Food and Empty Plates.
              </h1>
              <p className="text-base leading-relaxed text-muted-foreground">
                Every evening, tonnes of freshly prepared, unserved food from hotels, corporate
                canteens, and events go to landfill—often within kilometres of community shelters
                seeking nutritious meals. FoodBridge replaces ad-hoc phone calls with structured,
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

      <section className="bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StaggerContainer className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Target,
                title: 'Our Mission',
                desc: 'Make surplus food redistribution as effortless as ordering a delivery—while upholding strict hygiene, temperature, and allergen transparency.',
              },
              {
                icon: Globe2,
                title: 'Our Vision',
                desc: 'Cities where zero edible food enters landfills and every verified community kitchen has predictable access to wholesome surplus.',
              },
              {
                icon: ShieldCheck,
                title: 'Our Approach',
                desc: 'Combine AI-assisted listing speed, partial batch reservations, and QR-verified volunteer handoffs into one accountable ecosystem.',
              },
            ].map((item) => (
              <StaggerItem key={item.title}>
                <div className="h-full rounded-2xl border border-border bg-ivory/70 p-7 dark:bg-muted/30">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest text-ivory">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 font-heading text-xl font-bold text-foreground">{item.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      <section className="border-y border-border bg-beige/50 py-20 dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              How the Ecosystem Works
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-foreground">
              Four Interconnected Pillars
            </h2>
          </ScrollReveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Users, title: 'Providers', text: 'Hotels, restaurants, hostels, and event caterers.' },
              { icon: HeartHandshake, title: 'Verified NGOs', text: 'Shelters, food banks, and community kitchens.' },
              { icon: Leaf, title: 'Volunteers', text: 'Local riders & drivers with insulated bags.' },
              { icon: ShieldCheck, title: 'Operations Admin', text: 'Organisation verification, safety & dispute resolution.' },
            ].map((pillar) => (
              <div key={pillar.title} className="rounded-2xl border border-border bg-card p-6">
                <pillar.icon className="h-6 w-6 text-emerald" />
                <h3 className="mt-4 font-heading text-base font-bold text-foreground">{pillar.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{pillar.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                The Team (Demo)
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-foreground">
                Builders Behind FoodBridge
              </h2>
            </div>
          </ScrollReveal>

          <StaggerContainer className="mt-10 grid gap-8 md:grid-cols-3">
            {TEAM.map((member) => (
              <StaggerItem key={member.name}>
                <div className="overflow-hidden rounded-2xl border border-border bg-ivory/50 dark:bg-muted/20">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="h-60 w-full object-cover"
                  />
                  <div className="p-6">
                    <h3 className="font-heading text-lg font-bold text-foreground">{member.name}</h3>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {member.role}
                    </p>
                    <p className="mt-2.5 text-sm text-muted-foreground">{member.bio}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </PageTransition>
  );
};
