import React, { useRef } from 'react';
import { useInView } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Leaf, TrendingUp } from 'lucide-react';
import { GlassCard, Section } from '@/components/scrolly/Section';
import { CountUp } from '@/components/scrolly/CountUp';
import { Reveal } from '@/components/scrolly/Reveal';
import { MONTHLY_IMPACT_RECORDS } from '@/data/mock/reservations';

export const ImpactChartsSection: React.FC = () => {
  const chartRef = useRef<HTMLDivElement>(null);
  const inView = useInView(chartRef, { once: true, amount: 0.25 });

  return (
    <Section id="impact" className="border-t border-[#29505B]/15 bg-[#D8E1E3] py-24 dark:border-white/10 dark:bg-[#0F1E23]">
      <div ref={chartRef} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <Reveal>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#BC6C29]">
              <Leaf className="h-3.5 w-3.5" /> 04 / Measurable Sustainability
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#29505B] dark:text-[#D8E1E3] sm:text-5xl">
              Impact Tracked Down to Every Meal.
            </h2>
          </Reveal>
          <span className="w-fit rounded-full border border-[#29505B]/20 bg-white/75 px-3 py-1 text-xs font-medium text-[#29505B] dark:border-white/15 dark:bg-[#162A30] dark:text-[#D8E1E3]">
            Live Impact Telemetry
          </span>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <GlassCard className="p-5">
            <p className="text-xs font-medium text-[#29505B]/70 dark:text-[#D8E1E3]/70">Monthly Growth</p>
            <p className="mt-1 font-display text-3xl font-bold text-[#BC6C29]">
              +<CountUp value={24} suffix="%" />
            </p>
          </GlassCard>
          <GlassCard className="p-5">
            <p className="text-xs font-medium text-[#29505B]/70 dark:text-[#D8E1E3]/70">Safe Handover Rate</p>
            <p className="mt-1 font-display text-3xl font-bold text-[#29505B] dark:text-[#D8E1E3]">
              <CountUp value={96} suffix=".4%" />
            </p>
          </GlassCard>
          <GlassCard className="p-5">
            <p className="text-xs font-medium text-[#29505B]/70 dark:text-[#D8E1E3]/70">Estimated CO₂ Avoided</p>
            <p className="mt-1 font-display text-3xl font-bold text-[#BC6C29]">
              <CountUp value={48620} suffix=" kg" />
            </p>
          </GlassCard>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <GlassCard glow className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#29505B] dark:text-[#D8E1E3]">Meals Rescued Trend</h3>
              <TrendingUp className="h-4 w-4 text-[#BC6C29]" />
            </div>
            <div className="mt-4 h-64 w-full">
              {inView && (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={MONTHLY_IMPACT_RECORDS}>
                    <defs>
                      <linearGradient id="scrollyAreaLight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#BC6C29" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#BC6C29" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(41,80,91,0.12)" />
                    <XAxis dataKey="month" stroke="#29505B" fontSize={12} />
                    <YAxis stroke="#29505B" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#D8E1E3',
                        borderRadius: '12px',
                        color: '#29505B',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="mealsRescued"
                      stroke="#BC6C29"
                      strokeWidth={2.5}
                      fill="url(#scrollyAreaLight)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </GlassCard>

          <GlassCard glow className="p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#29505B]">
                Surplus Food Rescued (kg)
              </h3>
              <span className="font-mono text-xs font-semibold text-[#BC6C29]">Jul – Dec</span>
            </div>
            <div className="mt-4 h-64 w-full">
              {inView && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_IMPACT_RECORDS}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(41,80,91,0.12)" />
                    <XAxis dataKey="month" stroke="#29505B" fontSize={12} />
                    <YAxis stroke="#29505B" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#D8E1E3',
                        borderRadius: '12px',
                        color: '#29505B',
                      }}
                    />
                    <Bar dataKey="foodKg" fill="#29505B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </Section>
  );
};
