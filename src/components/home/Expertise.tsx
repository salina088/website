'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Wrench,
  Palette,
  CloudCog,
  ArrowUpRight,
  ChevronRight,
} from 'lucide-react';

interface ServiceTrack {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  highlights: string[];
  imageSrc: string;
  icon: typeof BarChart3;
}

// Add your 4 images in public/images/ (e.g., '/images/analytics.jpg')
const tracks: ServiceTrack[] = [
  {
    id: 'analytics',
    number: '01',
    title: 'Data Analytics & Business Intelligence',
    tagline: 'Clarity across every daily metric',
    description:
      'Clean reporting views and live summaries that turn scattered records into simple, actionable insights for faster everyday decisions.',
    highlights: ['Live KPI Summaries', 'Automated Daily Reports', 'Clean Visual Charts'],
    imageSrc: '/images/data.jpg',
    icon: BarChart3,
  },
  {
    id: 'support',
    number: '02',
    title: 'IT Consulting & Maintenance Support',
    tagline: 'Steady care that keeps teams moving',
    description:
      'Proactive technical guidance, routine troubleshooting, and dependable upkeep so your internal tools stay fast and reliable as you grow.',
    highlights: ['Routine Health Checks', 'Fast Issue Resolution', 'System Planning'],
    imageSrc: '/images/It.jpg',
    icon: Wrench,
  },
  {
    id: 'branding',
    number: '03',
    title: 'Graphic Design & Branding Solutions',
    tagline: 'Visual identity built to stand out',
    description:
      'Thoughtful brand systems, clean layouts, and cohesive visual assets crafted to make your business unmistakable across every touchpoint.',
    highlights: ['Brand Identity Systems', 'Marketing Visuals', 'Cohesive UI Assets'],
    imageSrc: '/images/design.jpg',
    icon: Palette,
  },
  {
    id: 'devops',
    number: '04',
    title: 'Cloud Computing & DevOps',
    tagline: 'Resilient hosting and effortless releases',
    description:
      'Dependable cloud architecture and streamlined deployment pipelines that keep your applications online, secure, and ready to scale.',
    highlights: ['Managed Cloud Setup', 'Smooth Deployments', 'Uptime & Security'],
    imageSrc: '/images/devop.jpg',
    icon: CloudCog,
  },
];

export default function Expertise() {
  const [activeId, setActiveId] = useState<string>(tracks[0].id);
  const active = tracks.find((t) => t.id === activeId) ?? tracks[0];
  const ActiveIcon = active.icon;

  return (
    <section className="relative overflow-hidden border-t border-[#241540] bg-[#080511] py-24">
      {/* Ambient Violet Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[860px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7e22ce]/15 blur-[160px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* Top Header Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#241540] pb-10 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full border border-[#3b2366] bg-[#120a24] px-3.5 py-1 text-[11px] font-bold tracking-[0.22em] text-[#c084fc] uppercase">
              What We Do Together
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-4xl leading-[1.1] font-extrabold tracking-tight text-white sm:text-5xl">
              Built For How{' '}
              <span className="bg-gradient-to-r from-[#d8b4fe] via-[#c084fc] to-[#9333ea] bg-clip-text text-transparent">
                Real Teams Work
              </span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#b8b2c8] sm:text-base">
              Clean systems, thoughtful visuals, and steady support that make
              everyday work feel effortless.
            </p>
          </div>

          <Link
            href="/services"
            className="group inline-flex w-fit items-center gap-1.5 rounded-xl border border-[#3b2366] bg-[#130b24] px-5 py-2.5 text-sm font-bold text-white transition-all duration-200 hover:border-[#9333ea] hover:bg-[#190e30] hover:shadow-[0_0_24px_rgba(147,51,234,0.35)]"
          >
            <span>View All Services</span>
            <ChevronRight className="h-4 w-4 text-[#c084fc] transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Interactive Split Stage: Numbered Track List + Wide Visual Preview */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Numbered Track Selector (5 Cols) */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-5">
            {tracks.map((track) => {
              const isSelected = track.id === active.id;

              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => setActiveId(track.id)}
                  onMouseEnter={() => setActiveId(track.id)}
                  className={`group relative flex items-center justify-between gap-4 rounded-2xl border p-5 text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-[#9333ea] bg-gradient-to-r from-[#1b0f36] to-[#130b24] shadow-[0_12px_35px_rgba(126,34,206,0.28)]'
                      : 'border-[#241540] bg-[#130b24]/60 hover:border-[#3b2366] hover:bg-[#150c29]'
                  }`}
                >
                  {/* Active Left Accent Indicator */}
                  <span
                    className={`absolute top-4 bottom-4 left-0 w-1 rounded-r-full transition-opacity duration-200 ${
                      isSelected
                        ? 'bg-gradient-to-b from-[#d8b4fe] to-[#9333ea] opacity-100'
                        : 'opacity-0'
                    }`}
                  />

                  <div className="flex items-start gap-4">
                    <span
                      className={`font-[family-name:var(--font-heading)] text-sm font-extrabold tracking-widest transition-colors ${
                        isSelected ? 'text-[#c084fc]' : 'text-[#6d5c8c]'
                      }`}
                    >
                      {track.number}
                    </span>

                    <div>
                      <h3
                        className={`font-[family-name:var(--font-heading)] text-base font-bold transition-colors sm:text-lg ${
                          isSelected
                            ? 'text-white'
                            : 'text-[#cbd5e1] group-hover:text-white'
                        }`}
                      >
                        {track.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#94a3b8]">
                        {track.tagline}
                      </p>
                    </div>
                  </div>

                  <ArrowUpRight
                    className={`h-5 w-5 shrink-0 transition-all duration-200 ${
                      isSelected
                        ? 'translate-x-0.5 -translate-y-0.5 text-[#c084fc]'
                        : 'text-[#4c3b6b] group-hover:text-[#b8b2c8]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Right: Wide Cinema Visual & Detail Panel (7 Cols) */}
          <div className="lg:col-span-7">
            <div
              key={active.id}
              className="animate-word-cycle flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-[#2a194a] bg-[#130b24] shadow-[0_20px_60px_rgba(6,3,15,0.8)]"
            >
              {/* Large 16:9 Picture Stage */}
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#241540] bg-[#0b0617]">
                {active.imageSrc ? (
                  <img
                    src={active.imageSrc}
                    alt={active.title}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#231247] via-[#130b24] to-[#080511] p-8">
                    {/* Decorative Concentric Rings */}
                    <div className="pointer-events-none absolute h-56 w-56 rounded-full border border-[#3b2366]/60" />
                    <div className="pointer-events-none absolute h-80 w-80 rounded-full border border-[#2a194a]/50" />

                    <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-[#4c2b85] bg-[#190e30] text-[#d8b4fe] shadow-[0_0_40px_rgba(147,51,234,0.35)]">
                      <ActiveIcon className="h-9 w-9" />
                    </div>
                    <span className="relative mt-4 rounded-full border border-[#3b2366] bg-[#0b0617]/80 px-3.5 py-1 text-[11px] font-semibold tracking-widest text-[#c084fc] uppercase">
                      Track {active.number} • Visual Ready
                    </span>
                  </div>
                )}

                {/* Bottom Gradient Vignette */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#130b24] to-transparent" />
              </div>

              {/* Bottom Description & Capability Pills */}
              <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-white">
                      {active.title}
                    </h3>
                    <Link
                      href="/services"
                      className="inline-flex items-center gap-1 text-xs font-bold tracking-wider text-[#c084fc] uppercase transition-colors hover:text-[#e9d5ff]"
                    >
                      <span>Explore Track</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#b8b2c8] sm:text-base">
                    {active.description}
                  </p>
                </div>

                {/* Feature Tag Pills */}
                <div className="mt-6 flex flex-wrap gap-2 border-t border-[#241540] pt-5">
                  {active.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#3b2366] bg-[#190e30] px-3.5 py-1.5 text-xs font-medium text-[#d8b4fe]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}