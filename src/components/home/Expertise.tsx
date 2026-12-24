'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Layers } from 'lucide-react';

export interface ExpertiseTrackItem {
  id: string;
  num: string;
  title: string;
  shortSummary: string;
  description: string;
  image: string;
  href?: string;
  ctaLabel?: string;
  highlights?: string[];
}

export interface ExpertiseCmsData {
  eyebrow: string;
  heading: string;
  highlightText: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  trackCtaLabel?: string;
  tracks: ExpertiseTrackItem[];
}

export const DEFAULT_EXPERTISE_DATA: ExpertiseCmsData = {
  eyebrow: 'WHAT WE DO TOGETHER',
  heading: 'Built For How',
  highlightText: 'Real Teams Work',
  subtitle:
    'Clean systems, thoughtful visuals, and steady support that make everyday work feel effortless.',
  ctaLabel: 'View All Services',
  ctaHref: '/services',
  trackCtaLabel: 'EXPLORE TRACK',
  tracks: [
    {
      id: 'analytics',
      num: '01',
      title: 'Data Analytics & Business Intelligence',
      shortSummary: 'Clarity across every daily metric',
      description:
        'Interactive reporting dashboards and structured data pipelines that turn daily records into clear, actionable insights for faster decisions.',
      image: '/images/expertise-analytics.jpg',
      href: '/services',
      ctaLabel: 'EXPLORE TRACK',
      highlights: ['Live KPI Dashboards', 'Automated Reports', 'Trend Forecasting'],
    },
    {
      id: 'consulting',
      num: '02',
      title: 'IT Consulting & Maintenance Support',
      shortSummary: 'Steady care that keeps teams moving',
      description:
        'Proactive audits, security hardening, and dependable SLA maintenance so internal tools stay fast and available.',
      image: '/images/expertise-consulting.jpg',
      href: '/services',
      ctaLabel: 'EXPLORE TRACK',
      highlights: ['System Audits', '24/7 Monitoring', 'Workflow Advisory'],
    },
    {
      id: 'design',
      num: '03',
      title: 'Graphic Design & Branding Solutions',
      shortSummary: 'Visual identity built to stand out',
      description:
        'Cohesive brand systems, UI kits, and print-ready assets crafted for recognition across web and physical touchpoints.',
      image: '/images/expertise-design.jpg',
      href: '/services',
      ctaLabel: 'EXPLORE TRACK',
      highlights: ['Brand Guidelines', 'Design Systems', 'Campaign Assets'],
    },
    {
      id: 'cloud',
      num: '04',
      title: 'Cloud Computing & DevOps',
      shortSummary: 'Resilient hosting and effortless releases',
      description:
        'Automated CI/CD pipelines, container orchestration, and cost-aware cloud infrastructure built to scale smoothly.',
      image: '/images/expertise-cloud.jpg',
      href: '/services',
      ctaLabel: 'EXPLORE TRACK',
      highlights: ['Zero-Downtime CI/CD', 'Auto-Scaling', 'Backup & Recovery'],
    },
  ],
};

interface ExpertiseProps {
  data?: Partial<ExpertiseCmsData> | null;
}

export default function Expertise({ data }: ExpertiseProps) {
  const [cmsExpertise, setCmsExpertise] =
    useState<Partial<ExpertiseCmsData> | null>(null);

  useEffect(() => {
    if (data) return;
    let active = true;
    const controller = new AbortController();

    fetch(`/api/admin/content?key=home-page&_t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal,
      headers: { 'Cache-Control': 'no-cache' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        const payload = json?.data?.payload ?? json?.payload ?? json;
        const expertisePayload = payload?.expertise;
        if (expertisePayload && typeof expertisePayload === 'object') {
          setCmsExpertise(expertisePayload as Partial<ExpertiseCmsData>);
        }
      })
      .catch(() => {
        // Keep prop/default fallback
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [data]);

  const effectiveData = data ?? cmsExpertise;

  const sectionData: ExpertiseCmsData = {
    ...DEFAULT_EXPERTISE_DATA,
    ...(effectiveData ?? {}),
    eyebrow: effectiveData?.eyebrow?.trim() || DEFAULT_EXPERTISE_DATA.eyebrow,
    heading: effectiveData?.heading?.trim() || DEFAULT_EXPERTISE_DATA.heading,
    highlightText:
      effectiveData?.highlightText?.trim() ||
      DEFAULT_EXPERTISE_DATA.highlightText,
    subtitle:
      effectiveData?.subtitle !== undefined
        ? effectiveData.subtitle
        : DEFAULT_EXPERTISE_DATA.subtitle,
    ctaLabel: effectiveData?.ctaLabel?.trim() || DEFAULT_EXPERTISE_DATA.ctaLabel,
    ctaHref: effectiveData?.ctaHref?.trim() || DEFAULT_EXPERTISE_DATA.ctaHref,
    trackCtaLabel:
      effectiveData?.trackCtaLabel?.trim() ||
      DEFAULT_EXPERTISE_DATA.trackCtaLabel,
    tracks:
      effectiveData?.tracks && effectiveData.tracks.length > 0
        ? effectiveData.tracks
        : DEFAULT_EXPERTISE_DATA.tracks,
  };

  const tracks = sectionData.tracks;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeTrack = tracks[activeIndex] ?? tracks[0];

  if (!activeTrack) return null;

  return (
    <section className="relative overflow-hidden border-b border-[#639CC5]/25 bg-white py-20 text-[#03203D]">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-[#639CC5]/45 bg-[#E6EFF6] px-4 py-1.5 text-[11px] font-extrabold tracking-[0.2em] text-[#03203D] uppercase">
              {sectionData.eyebrow}
            </span>

            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#03203D] sm:text-5xl">
              {sectionData.heading}{' '}
              <span className="text-[#2B638E]">{sectionData.highlightText}</span>
            </h2>

            {sectionData.subtitle ? (
              <p className="mt-3 text-sm leading-relaxed text-[#03203D]/75 sm:text-base">
                {sectionData.subtitle}
              </p>
            ) : null}
          </div>

          <Link
            href={sectionData.ctaHref || '/services'}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-[#639CC5]/45 bg-white px-4 py-2.5 text-xs font-extrabold text-[#03203D] shadow-2xs transition hover:border-[#03203D] hover:bg-[#F4F8FB] md:self-auto"
          >
            <span>{sectionData.ctaLabel}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            {tracks.map((track, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={track.id || `${track.num}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`flex w-full cursor-pointer items-start justify-between gap-4 rounded-2xl border p-5 text-left transition-all ${
                    isActive
                      ? 'border-[#2B638E] bg-[#F4F8FB] shadow-[0_14px_30px_-18px_rgba(3,32,61,0.3)]'
                      : 'border-[#639CC5]/25 bg-white hover:border-[#639CC5]/60 hover:bg-[#F9FCFF]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#639CC5]">
                        {track.num || String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-sm font-extrabold text-[#03203D] sm:text-base">
                        {track.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#03203D]/70">
                      {track.shortSummary}
                    </p>
                  </div>
                  <ArrowUpRight
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#03203D]' : 'text-[#639CC5]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-[#639CC5]/35 bg-white p-6 shadow-[0_20px_48px_-22px_rgba(3,32,61,0.22)]">
              <div className="relative overflow-hidden rounded-2xl border border-[#639CC5]/25 bg-[#F4F8FB]">
                {activeTrack.image ? (
                  <img
                    src={activeTrack.image}
                    alt={activeTrack.title}
                    className="h-64 w-full object-cover sm:h-72"
                  />
                ) : (
                  <div className="flex h-64 w-full items-center justify-center text-sm font-bold text-[#1B4F7C] sm:h-72">
                    {activeTrack.title}
                  </div>
                )}

                <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-[#03203D] uppercase shadow-xs">
                  <Layers className="h-3 w-3 text-[#2B638E]" />
                  TRACK {activeTrack.num || String(activeIndex + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-xl font-extrabold text-[#03203D]">
                  {activeTrack.title}
                </h3>
                <Link
                  href={activeTrack.href || sectionData.ctaHref || '/services'}
                  className="inline-flex items-center gap-1 text-xs font-extrabold tracking-[0.14em] text-[#03203D] uppercase hover:text-[#2B638E]"
                >
                  <span>{activeTrack.ctaLabel || sectionData.trackCtaLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[#03203D]/75">
                {activeTrack.description}
              </p>

              {activeTrack.highlights && activeTrack.highlights.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {activeTrack.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#639CC5]/35 bg-[#F4F8FB] px-3.5 py-1.5 text-xs font-semibold text-[#03203D]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}