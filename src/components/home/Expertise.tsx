"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, Cloud, Palette, Wrench } from "lucide-react";

export interface ExpertiseTrackItem {
  id: string;
  code: string;
  title: string;
  shortSubtitle: string;
  description: string;
  image: string;
  badge: string;
  href: string;
  pills: string[];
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

export const DEFAULT_EXPERTISE_DATA: ExpertiseCmsData = {
  eyebrow: "WHAT WE DO TOGETHER",
  heading: "Built For How Real Teams",
  highlightText: "Work",
  subtitle:
    "Clean systems, thoughtful visuals, and steady support that make everyday work feel effortless.",
  ctaLabel: "View All Services",
  ctaHref: "/services",
  tracks: [
    {
      id: "data-analytics",
      code: "01",
      title: "Data Analytics & Business Intelligence",
      shortSubtitle: "Clarity across every daily metric",
      description:
        "Interactive reporting dashboards and structured data pipelines that turn daily records into clear, actionable insights for faster decisions.",
      image: "/images/expertise-analytics.jpg",
      badge: "TRACK 01",
      href: "/services/data-analytics",
      pills: ["Live KPI Dashboards", "Automated Reports", "Trend Forecasting"],
    },
    {
      id: "it-consulting",
      code: "02",
      title: "IT Consulting & Maintenance Support",
      shortSubtitle: "Steady care that keeps teams moving",
      description:
        "Proactive infrastructure audits, preventive maintenance, and responsive local technical care designed to keep your operations running smoothly.",
      image: "/images/expertise-consulting.jpg",
      badge: "TRACK 02",
      href: "/services/it-consulting",
      pills: ["System Health Audits", "Scheduled Backups", "Dedicated Support"],
    },
    {
      id: "graphic-design",
      code: "03",
      title: "Graphic Design & Branding Solutions",
      shortSubtitle: "Visual identity built to stand out",
      description:
        "Cohesive brand identities, typography systems, and clean visual layouts crafted to give your organization a memorable presence everywhere.",
      image: "/images/expertise-design.jpg",
      badge: "TRACK 03",
      href: "/services/graphic-design",
      pills: ["Brand Identity", "UI Design Systems", "Campaign Visuals"],
    },
    {
      id: "cloud-devops",
      code: "04",
      title: "Cloud Computing & DevOps",
      shortSubtitle: "Resilient hosting and effortless releases",
      description:
        "Dependable cloud architecture and streamlined deployment pipelines that keep your applications online, secure, and ready to scale.",
      image: "/images/expertise-devops.jpg",
      badge: "TRACK 04",
      href: "/services/cloud-devops",
      pills: ["Managed Cloud Setup", "Smooth Deployments", "Uptime & Security"],
    },
  ],
};

const TRACK_ICONS = [BarChart3, Wrench, Palette, Cloud];

export default function Expertise({
  data,
}: {
  data?: Partial<ExpertiseCmsData> | null;
}) {
  const cms: ExpertiseCmsData = {
    ...DEFAULT_EXPERTISE_DATA,
    ...(data ?? {}),
    tracks: data?.tracks?.length
      ? data.tracks.map((track, i) => ({
          ...DEFAULT_EXPERTISE_DATA.tracks[i % 4],
          ...track,
          code: track.code || DEFAULT_EXPERTISE_DATA.tracks[i % 4].code,
          image: track.image || DEFAULT_EXPERTISE_DATA.tracks[i % 4].image,
          badge: track.badge || DEFAULT_EXPERTISE_DATA.tracks[i % 4].badge,
          href: track.href || DEFAULT_EXPERTISE_DATA.tracks[i % 4].href,
          pills: track.pills?.length
            ? track.pills.slice(0, 3)
            : DEFAULT_EXPERTISE_DATA.tracks[i % 4].pills,
        }))
      : DEFAULT_EXPERTISE_DATA.tracks,
  };

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= cms.tracks.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, cms.tracks.length]);

  const activeTrack = cms.tracks[activeIndex] ?? cms.tracks[0];
  const ActiveIcon = TRACK_ICONS[activeIndex % TRACK_ICONS.length];

  return (
    <section
      className="mx-auto w-full max-w-6xl px-4 pt-12 pb-20 sm:px-6"
      style={{ fontFamily: "var(--font-sans), 'Manrope', sans-serif" }}
    >
      <style>{`
        .sb-glass-track {
          position: relative;
          overflow: hidden;
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          transition:
            transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.32s cubic-bezier(0.22, 1, 0.36, 1),
            background 0.36s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.38s cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }
        .sb-glass-track::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            115deg,
            rgba(255, 255, 255, 0) 15%,
            rgba(255, 255, 255, 0.72) 50%,
            rgba(99, 156, 197, 0.14) 85%,
            rgba(255, 255, 255, 0) 100%
          );
          transform: translateX(-115%);
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }
        .sb-glass-track:hover::after {
          transform: translateX(115%);
        }
        .sb-glass-bar {
          position: absolute;
          top: 10px;
          bottom: 10px;
          left: 0;
          width: 4px;
          border-radius: 0 999px 999px 0;
          background: linear-gradient(180deg, #03203D 0%, #2B638E 55%, #639CC5 100%);
          box-shadow: 0 0 14px rgba(99, 156, 197, 0.65);
          transition:
            transform 0.36s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.3s ease;
        }
      `}</style>

      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <span className="inline-flex rounded-full border border-[#639CC5]/25 bg-white/85 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#2B638E] backdrop-blur-md">
            {cms.eyebrow}
          </span>
          <h2 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-0.035em] text-[#03203D] sm:text-[46px]">
            {cms.heading}{" "}
            <span className="text-[#2B638E]">{cms.highlightText}</span>
          </h2>
          <p className="mt-2.5 max-w-xl text-sm font-medium leading-relaxed text-[#03203D]/65">
            {cms.subtitle}
          </p>
        </div>

        <Link
          href={cms.ctaHref}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#639CC5]/30 bg-white/90 px-4 py-2 text-xs font-bold text-[#03203D] shadow-2xs backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2B638E]/50 hover:bg-white"
        >
          <span>{cms.ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#2B638E]" />
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-5">
          {cms.tracks.map((track, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={track.id || track.code}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                className={`sb-glass-track group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border px-5 py-4.5 text-left ${
                  isActive
                    ? "border-[#2B638E]/50 bg-gradient-to-r from-white/95 via-[#F6FAFF]/90 to-[#EBF4FC]/85 shadow-[0_18px_36px_-18px_rgba(3,32,61,0.34),inset_0_1px_0_rgba(255,255,255,0.9)]"
                    : "border-[#639CC5]/20 bg-white/75 hover:translate-x-1.5 hover:border-[#639CC5]/55 hover:bg-white/90 hover:shadow-[0_16px_32px_-18px_rgba(43,99,142,0.32),inset_0_1px_0_rgba(255,255,255,0.95)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`sb-glass-bar ${
                    isActive
                      ? "translate-y-0 opacity-100"
                      : "-translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-65"
                  }`}
                />

                <div className="relative z-10 flex min-w-0 items-start gap-3.5 pl-1.5">
                  <span
                    className={`pt-0.5 text-[11px] font-bold tabular-nums transition-colors duration-300 ${
                      isActive ? "text-[#2B638E]" : "text-[#639CC5]"
                    }`}
                  >
                    {track.code}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-bold tracking-[-0.02em] text-[#03203D]">
                      {track.title}
                    </div>
                    <div className="mt-0.5 truncate text-xs font-medium text-[#03203D]/60">
                      {track.shortSubtitle}
                    </div>
                  </div>
                </div>

                <ArrowUpRight
                  className={`relative z-10 h-4 w-4 shrink-0 transition-transform duration-300 ease-out ${
                    isActive
                      ? "translate-x-0.5 -translate-y-0.5 text-[#2B638E]"
                      : "text-[#2B638E]/55 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#03203D]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        {activeTrack && (
          <div className="flex min-w-0 flex-col justify-between rounded-3xl border border-[#639CC5]/25 bg-white/90 p-5 shadow-[0_20px_44px_-26px_rgba(3,32,61,0.28)] backdrop-blur-md lg:col-span-7 sm:p-6">
            <div>
              <div className="relative overflow-hidden rounded-xl border border-[#639CC5]/15 bg-[#071B33]">
                <img
                  key={activeTrack.image}
                  src={activeTrack.image}
                  alt={activeTrack.title}
                  className="h-64 w-full object-cover transition-transform duration-700 ease-out sm:h-72"
                />
                <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/85 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#03203D] shadow-xs backdrop-blur-md">
                  <ActiveIcon className="h-3 w-3 text-[#2B638E]" />
                  {activeTrack.badge}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="text-[22px] font-extrabold tracking-[-0.025em] text-[#03203D]">
                  {activeTrack.title}
                </h3>
                <Link
                  href={activeTrack.href}
                  className="group/link inline-flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#03203D] transition-colors duration-200 hover:text-[#2B638E]"
                >
                  <span>Explore Track</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                </Link>
              </div>

              <p className="mt-2 text-sm font-medium leading-relaxed text-[#03203D]/68">
                {activeTrack.description}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {activeTrack.pills.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full border border-[#639CC5]/25 bg-[#F4F8FB]/85 px-3.5 py-1.5 text-xs font-semibold text-[#03203D]/85 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2B638E]/45 hover:bg-white"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}