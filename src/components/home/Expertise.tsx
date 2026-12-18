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
  type LucideIcon,
} from 'lucide-react';

export interface ExpertiseTrackItem {
  id: string;
  slug: string;
  title: string;
  shortSubtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  pills: [string, string, string] | string[];
  iconKey?: 'analytics' | 'consulting' | 'design' | 'devops';
}

export interface ExpertiseCmsData {
  eyebrow: string;
  heading: string;
  highlightText: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  tracks: ExpertiseTrackItem[];
}

const ICON_BY_KEY: Record<string, LucideIcon> = {
  analytics: BarChart3,
  consulting: Wrench,
  design: Palette,
  devops: Cloud,
};

const ICON_BY_ID: Record<string, LucideIcon> = {
  '01': BarChart3,
  '02': Wrench,
  '03': Palette,
  '04': Cloud,
};

export const DEFAULT_EXPERTISE_DATA: ExpertiseCmsData = {
  eyebrow: 'What We Do Together',
  heading: 'Built For How',
  highlightText: 'Real Teams Work',
  subtitle:
    'Clean systems, thoughtful visuals, and steady support that make everyday work feel effortless.',
  ctaLabel: 'View All Services',
  ctaHref: '/services',
  tracks: [
    {
      id: '01',
      slug: 'track-01',
      title: 'Data Analytics & Business Intelligence',
      shortSubtitle: 'Clarity across every daily metric',
      description:
        'Interactive reporting dashboards and structured data pipelines that turn daily records into clear, actionable insights for faster decisions.',
      image: '/images/data.jpg',
      imageAlt: 'Data Analytics and Business Intelligence visual',
      pills: ['Live KPI Dashboards', 'Automated Reports', 'Trend Forecasting'],
      iconKey: 'analytics',
    },
    {
      id: '02',
      slug: 'track-02',
      title: 'IT Consulting & Maintenance Support',
      shortSubtitle: 'Steady care that keeps teams moving',
      description:
        'Proactive infrastructure audits, preventive maintenance, and responsive local technical care designed to keep your operations running smoothly.',
      image: '/images/It.jpg',
      imageAlt: 'IT Consulting and Maintenance Support team',
      pills: ['System Health Audits', 'Scheduled Backups', 'Dedicated Support'],
      iconKey: 'consulting',
    },
    {
      id: '03',
      slug: 'track-03',
      title: 'Graphic Design & Branding Solutions',
      shortSubtitle: 'Visual identity built to stand out',
      description:
        'Cohesive brand identities, typography systems, and clean visual layouts crafted to give your organization a memorable presence everywhere.',
      image: '/images/design.jpg',
      imageAlt: 'Graphic Design and Branding visual swatches',
      pills: ['Brand Identity', 'UI Design Systems', 'Campaign Visuals'],
      iconKey: 'design',
    },
    {
      id: '04',
      slug: 'track-04',
      title: 'Cloud Computing & DevOps',
      shortSubtitle: 'Resilient hosting and effortless releases',
      description:
        'Dependable cloud architecture and streamlined deployment pipelines that keep your applications online, secure, and ready to scale.',
      image: '/images/devop.jpg',
      imageAlt: 'Cloud Computing and DevOps network visual',
      pills: ['Managed Cloud Setup', 'Smooth Deployments', 'Uptime & Security'],
      iconKey: 'devops',
    },
  ],
};

interface ExpertiseProps {
  data?: Partial<ExpertiseCmsData> | null;
}

function resolveTrackIcon(track: ExpertiseTrackItem): LucideIcon {
  if (track.iconKey && ICON_BY_KEY[track.iconKey]) {
    return ICON_BY_KEY[track.iconKey];
  }
  return ICON_BY_ID[track.id] ?? BarChart3;
}

export default function Expertise({ data }: ExpertiseProps) {
  const sectionData: ExpertiseCmsData = {
    ...DEFAULT_EXPERTISE_DATA,
    ...(data ?? {}),
    tracks:
      data?.tracks && data.tracks.length > 0
        ? data.tracks.map((track, idx) => {
            const fallback = DEFAULT_EXPERTISE_DATA.tracks[idx] ?? DEFAULT_EXPERTISE_DATA.tracks[0];
            return {
              ...fallback,
              ...track,
              pills:
                track.pills && track.pills.length > 0
                  ? track.pills.slice(0, 3)
                  : fallback.pills,
            };
          })
        : DEFAULT_EXPERTISE_DATA.tracks,
  };

  const tracks = sectionData.tracks;
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < tracks.length ? activeIndex : 0;
  const active = tracks[safeIndex];
  const ActiveIcon = resolveTrackIcon(active);

  return (
    <section className="relative overflow-hidden bg-[#F4F8FB] py-24 text-[#03203D]">
      <div className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-full bg-[#639CC5]/20 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-[#639CC5]/45 bg-white px-4 py-1.5 text-[11px] font-extrabold tracking-[0.22em] text-[#03203D] uppercase shadow-2xs">
              {sectionData.eyebrow}
            </span>

            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl leading-[1.12] font-extrabold tracking-tight text-[#03203D] sm:text-5xl">
              {sectionData.heading}{' '}
              <span className="bg-gradient-to-r from-[#03203D] via-[#2B638E] to-[#639CC5] bg-clip-text text-transparent">
                {sectionData.highlightText}
              </span>
            </h2>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[#03203D]/75 sm:text-base">
              {sectionData.subtitle}
            </p>
          </div>

          <Link
            href={sectionData.ctaHref || '/services'}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#639CC5]/40 bg-white px-5 py-3 text-xs font-bold text-[#03203D] shadow-2xs transition-all duration-300 hover:border-[#03203D] hover:bg-[#E6EFF6] md:self-end"
          >
            <span>{sectionData.ctaLabel}</span>
            <ChevronRight className="h-4 w-4 text-[#639CC5]" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-3.5 lg:col-span-5">
            {tracks.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={`${item.id}-${idx}`}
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

          <div
            key={`${active.id}-${safeIndex}`}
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
                  href={`/services/${active.slug}`}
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