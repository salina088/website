'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  ChevronRight,
  BarChart3,
  Wrench,
  Palette,
  Cloud,
} from 'lucide-react';

interface ExpertiseTrack {
  id: string;
  title: string;
  shortSubtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  pills: [string, string, string];
  icon: React.ElementType;
}

const tracks: ExpertiseTrack[] = [
  {
    id: '01',
    title: 'Data Analytics & Business Intelligence',
    shortSubtitle: 'Clarity across every daily metric',
    description:
      'Interactive reporting dashboards and structured data pipelines that turn daily records into clear, actionable insights for faster decisions.',
    image:
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Data Analytics and Business Intelligence visual',
    pills: ['Live KPI Dashboards', 'Automated Reports', 'Trend Forecasting'],
    icon: BarChart3,
  },
  {
    id: '02',
    title: 'IT Consulting & Maintenance Support',
    shortSubtitle: 'Steady care that keeps teams moving',
    description:
      'Proactive infrastructure audits, preventive maintenance, and responsive local technical care designed to keep your operations running smoothly.',
    image:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'IT Consulting and Maintenance Support team',
    pills: ['System Health Audits', 'Scheduled Backups', 'Dedicated Support'],
    icon: Wrench,
  },
  {
    id: '03',
    title: 'Graphic Design & Branding Solutions',
    shortSubtitle: 'Visual identity built to stand out',
    description:
      'Cohesive brand identities, typography systems, and clean visual layouts crafted to give your organization a memorable presence everywhere.',
    image:
      'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Graphic Design and Branding visual swatches',
    pills: ['Brand Identity', 'UI Design Systems', 'Campaign Visuals'],
    icon: Palette,
  },
  {
    id: '04',
    title: 'Cloud Computing & DevOps',
    shortSubtitle: 'Resilient hosting and effortless releases',
    description:
      'Dependable cloud architecture and streamlined deployment pipelines that keep your applications online, secure, and ready to scale.',
    image:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Cloud Computing and DevOps network visual',
    pills: ['Managed Cloud Setup', 'Smooth Deployments', 'Uptime & Security'],
    icon: Cloud,
  },
];

export default function Expertise() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = tracks[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <section className="relative overflow-hidden bg-[#F4F8FB] py-24 text-[#03203D]">
      {/* Soft Stone Blue Glow */}
      <div className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-[#639CC5]/20 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* Top Row */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-[#639CC5]/45 bg-white px-4 py-1.5 text-[11px] font-extrabold tracking-[0.22em] text-[#03203D] uppercase shadow-2xs">
              What We Do Together
            </span>

            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl leading-[1.12] font-extrabold tracking-tight text-[#03203D] sm:text-5xl">
              Built For How{' '}
              <span className="bg-gradient-to-r from-[#03203D] via-[#2B638E] to-[#639CC5] bg-clip-text text-transparent">
                Real Teams Work
              </span>
            </h2>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#03203D]/75 sm:text-base">
              Clean systems, thoughtful visuals, and steady support that make
              everyday work feel effortless.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#639CC5]/40 bg-white px-5 py-3 text-xs font-bold text-[#03203D] shadow-2xs transition-all duration-300 hover:border-[#03203D] hover:bg-[#E6EFF6] md:self-end"
          >
            <span>View All Services</span>
            <ChevronRight className="h-4 w-4 text-[#639CC5]" />
          </Link>
        </div>

        {/* Main 12-Column Interactive Stage */}
        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-12">
          {/* Left Column: 01 - 04 Cards */}
          <div className="flex flex-col justify-between gap-3.5 lg:col-span-5">
            {tracks.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  className={`group relative flex w-full cursor-pointer items-center justify-between overflow-hidden rounded-2xl border px-5 py-5 text-left transition-all duration-300 ${
                    isSelected
                      ? 'border-[#639CC5] bg-white shadow-[0_14px_34px_-12px_rgba(3,32,61,0.18)]'
                      : 'border-[#639CC5]/25 bg-white/75 hover:border-[#639CC5] hover:bg-white'
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute top-3 bottom-3 left-0 w-1.5 rounded-r-full bg-gradient-to-b from-[#03203D] to-[#639CC5]"
                    />
                  )}

                  <div className="flex items-start gap-4 pl-1">
                    <span
                      className={`mt-0.5 font-[family-name:var(--font-heading)] text-xs font-extrabold transition-colors ${
                        isSelected
                          ? 'text-[#03203D]'
                          : 'text-[#639CC5] group-hover:text-[#03203D]'
                      }`}
                    >
                      {item.id}
                    </span>

                    <div>
                      <h3 className="font-[family-name:var(--font-heading)] text-[15px] font-extrabold text-[#03203D] sm:text-base">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-[#03203D]/65">
                        {item.shortSubtitle}
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight
                    className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                      isSelected
                        ? 'translate-x-0.5 -translate-y-0.5 text-[#03203D]'
                        : 'text-[#639CC5] group-hover:text-[#03203D]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column: Cinema Visual Frame */}
          <div
            key={active.id}
            className="animate-word-cycle flex flex-col justify-between rounded-3xl border border-[#639CC5]/30 bg-white p-5 shadow-[0_22px_50px_-16px_rgba(3,32,61,0.14)] sm:p-6 lg:col-span-7"
          >
            <div className="relative h-60 w-full overflow-hidden rounded-2xl border border-[#639CC5]/30 bg-[#E6EFF6] sm:h-72">
              <img
                src={active.image}
                alt={active.imageAlt}
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#03203D]/50 via-transparent to-transparent" />

              <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3.5 py-1 text-[11px] font-extrabold tracking-wider text-[#03203D] uppercase shadow-xs backdrop-blur-md">
                <ActiveIcon className="h-3.5 w-3.5 text-[#639CC5]" />
                <span>Track {active.id}</span>
              </div>
            </div>

            <div className="mt-6 px-1">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#03203D] sm:text-2xl">
                  {active.title}
                </h3>

                <Link
                  href="/services"
                  className="group/link inline-flex items-center gap-1 text-[11px] font-extrabold tracking-[0.18em] text-[#03203D] uppercase transition-colors hover:text-[#639CC5]"
                >
                  <span>Explore Track</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                </Link>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#03203D]/75 sm:text-[15px]">
                {active.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#639CC5]/20 pt-5">
                {active.pills.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-[#639CC5]/35 bg-[#E6EFF6] px-4 py-1.5 text-xs font-bold text-[#03203D]"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}