import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  HeartHandshake,
  Leaf,
  MapPin,
  PackageCheck,
  Quote,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { FoodListingCard } from '@/components/cards/FoodListingCard';
import { FoodMap } from '@/components/maps/FoodMap';
import {
  AnimatedCounter,
  PageTransition,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from '@/components/animations/MotionPrimitives';
import { useApp } from '@/context/AppContext';

const IMPACT_STATS = [
  { label: 'Meals Redistributed (Demo)', value: 48620, suffix: '+' },
  { label: 'Food Rescued in kg (Demo)', value: 19450, suffix: ' kg' },
  { label: 'Verified Food Partners (Demo)', value: 142, suffix: '' },
  { label: 'Successful Donations (Demo)', value: 3890, suffix: '' },
];

const USER_CATEGORIES = [
  {
    title: 'Restaurants & Hotels',
    desc: 'Turn end-of-service buffet and kitchen surplus into verified community meals in under 90 seconds.',
    icon: UtensilsCrossed,
    cta: 'Start Donating',
    role: 'provider' as const,
    accent: 'bg-mint text-forest',
  },
  {
    title: 'NGOs & Food Banks',
    desc: 'Discover nearby edible surplus, reserve partial or full batches, and coordinate safe cold-chain intake.',
    icon: HeartHandshake,
    cta: 'Find Food',
    role: 'ngo' as const,
    accent: 'bg-forest text-ivory',
  },
  {
    title: 'Volunteers',
    desc: 'Accept nearby pickup-to-shelter routes on a mobile-first view with QR handover verification.',
    icon: Truck,
    cta: 'Join Fleet',
    role: 'volunteer' as const,
    accent: 'bg-amber-soft text-amber-dark',
  },
  {
    title: 'Community Organisations',
    desc: 'Hostels, canteens, and event organisers reducing landfill waste while tracking ESG impact.',
    icon: Building2,
    cta: 'Partner With Us',
    role: 'provider' as const,
    accent: 'bg-beige text-charcoal',
  },
];

const DEMO_TESTIMONIALS = [
  {
    quote:
      'Listing our banquet surplus takes less than two minutes. Knowing 120 meals reached a shelter the same evening transformed how our kitchen operates.',
    author: 'Chef Aarav Mehta',
    role: 'The Green Leaf Bistro (Demo Testimonial)',
  },
  {
    quote:
      'Partial reservations let us claim exact portions our shelter can store safely. The volunteer QR handover makes every delivery accountable.',
    author: 'Priya Nair',
    role: 'HopeHands Community Kitchen (Demo Testimonial)',
  },
  {
    quote:
      'The mobile pickup flow gives me clear addresses, storage notes, and instant QR confirmation right at the restaurant gate.',
    author: 'Rohan Kulkarni',
    role: 'FoodBridge Volunteer (Demo Testimonial)',
  },
];

export const LandingPage: React.FC = () => {
  const { listings, organisations, loginAsDemo } = useApp();
  const navigate = useNavigate();
  const { scrollY } = useScroll();
  const heroImageY = useTransform(scrollY, [0, 500], [0, 42]);

  const previewListings = listings.filter((l) => l.status === 'active').slice(0, 3);

  const handleQuickRole = (role: 'provider' | 'ngo' | 'volunteer' | 'admin') => {
    loginAsDemo(role);
    navigate(`/${role}`);
  };

  return (
    <PageTransition>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-border bg-ivory pb-20 pt-12 dark:bg-background lg:pb-28 lg:pt-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald/25 bg-mint/70 px-3.5 py-1.5 text-xs font-semibold text-forest"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald" />
              AI-Assisted Surplus Food Redistribution
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="mt-5 font-heading text-4xl font-extrabold tracking-tight text-forest dark:text-ivory sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]"
            >
              Good Food Deserves a Second Chance.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-charcoal-muted dark:text-muted-foreground sm:text-lg"
            >
              Connecting surplus food with communities that need it. Together, we turn food waste
              into meaningful impact.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <Button size="lg" onClick={() => handleQuickRole('provider')}>
                Donate Surplus Food
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => handleQuickRole('ngo')}>
                Find Available Food
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.34 }}
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-muted-foreground"
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald" />
                Food Safety Declarations
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald" />
                Partial Batch Reservations
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald" />
                QR Handover Verification
              </span>
            </motion.div>
          </div>

          <div className="relative lg:col-span-6">
            <motion.div style={{ y: heroImageY }} className="relative">
              <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-elevated">
                <img
                  src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
                  alt="Freshly prepared healthy meals ready for community redistribution"
                  className="h-[380px] w-full object-cover sm:h-[440px]"
                />
              </div>

              {/* Floating Impact Indicator */}
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="absolute -bottom-5 left-4 right-4 rounded-2xl border border-border bg-card/95 p-4 shadow-elevated backdrop-blur-sm sm:left-6 sm:right-auto sm:w-72"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint text-forest">
                    <PackageCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Live Demo Rescue</p>
                    <p className="font-heading text-sm font-bold text-foreground">
                      75 portions • Indiranagar
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between text-[11px] text-emerald-700 dark:text-emerald-400">
                  <span>QR Handover Active</span>
                  <span className="font-semibold">3.5h window</span>
                </div>
              </motion.div>

              {/* Top Floating Badge */}
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="absolute -top-4 right-4 hidden rounded-xl border border-border bg-forest px-4 py-2.5 text-ivory shadow-card sm:block"
              >
                <p className="text-[11px] uppercase tracking-wider text-mint/80">CO₂ Avoided (Demo)</p>
                <p className="font-heading text-lg font-bold">48.6 tonnes</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* IMPACT STATISTICS */}
      <section className="border-b border-border bg-card py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Platform Impact Overview
            </span>
            <span className="rounded-full bg-beige px-3 py-1 text-[11px] font-medium text-charcoal-muted">
              Illustrative Demo Statistics
            </span>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {IMPACT_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-ivory/60 p-6 dark:bg-muted/30"
              >
                <p className="font-heading text-3xl font-extrabold text-forest dark:text-mint sm:text-4xl">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="mt-2 text-sm font-medium text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-ivory py-20 dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Seamless Coordination
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              From Surplus Kitchen to Community Table in Three Steps
            </h2>
            <p className="mt-3 text-muted-foreground">
              Every handoff is timed, safety-declared, and verified so edible food never sits idle.
            </p>
          </ScrollReveal>

          <StaggerContainer className="relative mt-14 grid gap-8 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Providers list surplus food',
                desc: 'Restaurants, hotels, and canteens log surplus portions with AI-assisted descriptions, storage conditions, and pickup deadlines.',
                icon: UtensilsCrossed,
              },
              {
                step: '02',
                title: 'NGOs discover & reserve food',
                desc: 'Verified shelters browse nearby listings on a live map and reserve the exact quantity their community needs.',
                icon: MapPin,
              },
              {
                step: '03',
                title: 'Volunteers collect & deliver it',
                desc: 'Volunteers claim nearby routes, verify pickup via QR code scan, and confirm safe delivery to the NGO.',
                icon: Truck,
              },
            ].map((item) => (
              <StaggerItem key={item.step}>
                <div className="relative h-full rounded-2xl border border-border bg-card p-7 shadow-subtle transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-mint text-forest">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <span className="font-heading text-3xl font-extrabold text-border">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-6 font-heading text-xl font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <div className="mt-10 text-center">
            <Link to="/how-it-works">
              <Button variant="outline">
                Explore Full Redistribution Journey
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* USER CATEGORIES */}
      <section id="providers" className="border-y border-border bg-beige/55 py-20 dark:bg-card/40">
        <div id="ngos" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Built for Every Role
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
                Four Dedicated Experiences, One Mission
              </h2>
            </div>
            <Link to="/register">
              <Button variant="secondary">Create an Account</Button>
            </Link>
          </ScrollReveal>

          <StaggerContainer className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {USER_CATEGORIES.map((cat) => (
              <StaggerItem key={cat.title}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-subtle transition hover:-translate-y-1 hover:shadow-card">
                  <div>
                    <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${cat.accent}`}>
                      <cat.icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-5 font-heading text-lg font-bold text-foreground">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{cat.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickRole(cat.role)}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:text-emerald dark:text-mint"
                  >
                    {cat.cta} <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* LIVE FOOD LISTINGS PREVIEW */}
      <section className="bg-ivory py-20 dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Live Surplus Feed (Demo)
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
                Available Food Listings Nearby
              </h2>
            </div>
            <Button variant="outline" onClick={() => handleQuickRole('ngo')}>
              Open NGO Discovery
              <ArrowRight className="h-4 w-4" />
            </Button>
          </ScrollReveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {previewListings.map((listing) => (
              <FoodListingCard
                key={listing.id}
                listing={listing}
                primaryActionLabel="Reserve in NGO View"
                onPrimaryAction={() => {
                  loginAsDemo('ngo');
                  navigate(`/ngo/food/${listing.id}`);
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* OUR IMPACT + INTERACTIVE MAP PREVIEW */}
      <section id="impact" className="border-y border-border bg-card py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                <Leaf className="h-4 w-4" /> Measurable Sustainability
              </span>
              <h2 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
                Hyperlocal Matching Cuts Transit Time &amp; Spoilage
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Our geospatial view pairs kitchens with verified shelters within a 10 km radius,
                preserving food quality and reducing carbon emissions from landfill decomposition.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-border bg-ivory p-4 dark:bg-muted/40">
                  <p className="font-heading text-2xl font-bold text-forest dark:text-mint">18 min</p>
                  <p className="text-xs text-muted-foreground">Avg. match-to-pickup (Demo)</p>
                </div>
                <div className="rounded-xl border border-border bg-ivory p-4 dark:bg-muted/40">
                  <p className="font-heading text-2xl font-bold text-forest dark:text-mint">96.4%</p>
                  <p className="text-xs text-muted-foreground">Safe handover rate (Demo)</p>
                </div>
              </div>
              <div className="pt-2">
                <Button onClick={() => handleQuickRole('admin')}>
                  Inspect Operations Control
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1} className="lg:col-span-7">
              <FoodMap
                listings={listings.filter((l) => l.status === 'active')}
                organisations={organisations}
                heightClass="h-[400px]"
                onSelectListing={(id) => {
                  loginAsDemo('ngo');
                  navigate(`/ngo/food/${id}`);
                }}
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-ivory py-20 dark:bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Community Voices
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-foreground">
                Trusted Across Kitchens &amp; Shelters
              </h2>
            </div>
            <span className="rounded-full bg-beige px-3 py-1 text-xs font-medium text-charcoal-muted">
              Sample Demo Testimonials
            </span>
          </ScrollReveal>

          <StaggerContainer className="mt-10 grid gap-6 md:grid-cols-3">
            {DEMO_TESTIMONIALS.map((t) => (
              <StaggerItem key={t.author}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-subtle">
                  <div>
                    <Quote className="h-7 w-7 text-emerald/40" />
                    <p className="mt-4 text-sm leading-relaxed text-foreground">“{t.quote}”</p>
                  </div>
                  <div className="mt-6 border-t border-border pt-4">
                    <p className="font-heading text-sm font-bold text-foreground">{t.author}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-forest py-20 text-ivory">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-emerald/40 bg-forest-800 px-3.5 py-1 text-xs font-medium text-mint">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
              Ready in under 2 minutes
            </div>
            <h2 className="mt-5 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Be Part of a Movement That Feeds More and Wastes Less.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm text-mint/80 sm:text-base">
              Join verified restaurants, community kitchens, and volunteer drivers building a
              zero-waste urban food network.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link to="/register?role=provider">
                <Button size="lg" variant="emerald">
                  Join as a Food Provider
                </Button>
              </Link>
              <Link to="/register?role=ngo">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-mint/40 bg-transparent text-ivory hover:bg-forest-800 hover:text-white"
                >
                  <Users className="h-4 w-4" />
                  Join as an NGO
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PageTransition>
  );
};
