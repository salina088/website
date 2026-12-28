"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Home,
  Info,
  Layers,
  GraduationCap,
  Briefcase,
  Mail,
  FolderKanban,
  Settings,
  ShieldCheck,
  Bell,
  LogOut,
  CheckCircle2,
  Menu,
  X,
  ArrowUpRight,
  RefreshCw,
  Globe,
  MessageSquare,
  Sparkles,
  ExternalLink,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";
import {
  AdminContext,
  DEFAULT_HERO,
  DEFAULT_SETTINGS,
  EMPTY_SUBMISSIONS,
  formatAdminDate,
  type AdminFeedback,
  type ContentKey,
  type HeroContent,
  type HomePageCmsPayload,
  type SocialSettings,
  type SubmissionRecord,
  type SubmissionsPayload,
} from "../../../components/admin/context";
import type { ServicesPageCmsPayload } from "../../../lib/services-cms";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Home", href: "/admin/dashboard/home", icon: Home },
  { label: "About Us", href: "/admin/dashboard/about", icon: Info },
  { label: "Services", href: "/admin/dashboard/services", icon: Layers },
  {
    label: "Enrollments",
    href: "/admin/dashboard/enrollments",
    icon: GraduationCap,
  },
  { label: "Careers", href: "/admin/dashboard/careers", icon: Briefcase },
  { label: "Contact Us", href: "/admin/dashboard/contact", icon: Mail },
  {
    label: "Start Project",
    href: "/admin/dashboard/projects",
    icon: FolderKanban,
  },
  {
    label: "Website Settings",
    href: "/admin/dashboard/settings",
    icon: Settings,
  },
  {
    label: "Admin Profile & Security",
    href: "/admin/dashboard/security",
    icon: ShieldCheck,
  },
];

type SubmissionWithDates = SubmissionRecord & {
  submittedAt?: string;
  created_at?: string;
};

type ActivityFilter = "all" | "Project" | "Enroll" | "Contact" | "Career";

function getRecordDate(item: SubmissionWithDates): string | undefined {
  const raw = item.createdAt ?? item.submittedAt ?? item.created_at;
  if (!raw) return undefined;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? String(raw) : parsed.toISOString();
}

function pickSubmissionArray(
  source: Record<string, unknown>,
  keys: string[]
): SubmissionRecord[] {
  for (const key of keys) {
    const val = source[key];
    if (Array.isArray(val)) return val as SubmissionRecord[];
  }
  return [];
}

function AnimatedCounter({
  value,
  className = "",
  duration = 700,
}: {
  value: number;
  className?: string;
  duration?: number;
}) {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevValueRef = useRef<number>(value);
  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    const startValue = hasMountedRef.current ? prevValueRef.current : 0;
    const endValue = value;
    hasMountedRef.current = true;

    if (startValue === endValue) {
      setDisplayValue(endValue);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startValue + (endValue - startValue) * eased);
      setDisplayValue(next);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevValueRef.current = endValue;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return <span className={className}>{displayValue}</span>;
}

function DashboardOverviewContent({
  submissions,
  refreshAll,
}: {
  submissions: SubmissionsPayload;
  refreshAll: () => Promise<void>;
}) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string>("Synced");
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");
  const [ringsReady, setRingsReady] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setRingsReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const todayInfo = useMemo(() => {
    const now = new Date();
    return {
      date: now.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      day: now.toLocaleDateString("en-US", { weekday: "long" }),
    };
  }, []);

  const counts = useMemo(
    () => ({
      inquiries: submissions.inquiries.length,
      enrollments: submissions.enrollments.length,
      messages: submissions.messages.length,
      applications: submissions.applications.length,
    }),
    [submissions]
  );

  const totalSubmissions =
    counts.inquiries +
    counts.enrollments +
    counts.messages +
    counts.applications;

  const recentActivity = useMemo(() => {
    const entries = [
      ...(submissions.inquiries as SubmissionWithDates[]).map((item, idx) => ({
        id: `inq-${item._id ?? idx}`,
        badge: "Project" as const,
        title: "New project inquiry",
        sub: `${item.fullName || item.name || "Client"} • ${
          item.projectType || item.email || ""
        }`,
        date: getRecordDate(item),
        href: "/admin/dashboard/projects",
      })),
      ...(submissions.enrollments as SubmissionWithDates[]).map((item, idx) => ({
        id: `enr-${item._id ?? idx}`,
        badge: "Enroll" as const,
        title: "New training enrollment",
        sub: `${item.fullName || item.name || "Student"} • ${
          item.course || item.email || ""
        }`,
        date: getRecordDate(item),
        href: "/admin/dashboard/enrollments",
      })),
      ...(submissions.messages as SubmissionWithDates[]).map((item, idx) => ({
        id: `msg-${item._id ?? idx}`,
        badge: "Contact" as const,
        title: "New contact message",
        sub: `${item.fullName || item.name || "Visitor"} • ${item.email || ""}`,
        date: getRecordDate(item),
        href: "/admin/dashboard/contact",
      })),
      ...(submissions.applications as SubmissionWithDates[]).map((item, idx) => ({
        id: `app-${item._id ?? idx}`,
        badge: "Career" as const,
        title: "New career application",
        sub: `${item.fullName || item.name || "Applicant"} • ${
          item.roleTitle || item.email || ""
        }`,
        date: getRecordDate(item),
        href: "/admin/dashboard/careers",
      })),
    ];

    const sorted = entries.sort(
      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
    );

    if (activityFilter === "all") return sorted.slice(0, 7);
    return sorted.filter((item) => item.badge === activityFilter).slice(0, 7);
  }, [submissions, activityFilter]);

  const handleSync = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshAll();
      setLastSyncedLabel(
        new Date().toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshAll]);

  const statItems = [
    {
      key: "inquiries",
      label: "Project Inquiries",
      sub: "Start Project leads",
      value: counts.inquiries,
      href: "/admin/dashboard/projects",
      icon: FolderKanban,
    },
    {
      key: "messages",
      label: "Contact Messages",
      sub: "Inbox inquiries",
      value: counts.messages,
      href: "/admin/dashboard/contact",
      icon: MessageSquare,
    },
    {
      key: "enrollments",
      label: "Enrollments",
      sub: "Training signups",
      value: counts.enrollments,
      href: "/admin/dashboard/enrollments",
      icon: GraduationCap,
    },
    {
      key: "applications",
      label: "Career Applications",
      sub: "Open role applicants",
      value: counts.applications,
      href: "/admin/dashboard/careers",
      icon: Briefcase,
    },
  ];

  const cmsModules = [
    {
      title: "Home CMS",
      desc: "Hero, partners, tracks & footer",
      href: "/admin/dashboard/home",
      publicHref: "/",
      icon: Layers,
    },
    {
      title: "About Us CMS",
      desc: "Story, mission & leadership",
      href: "/admin/dashboard/about",
      publicHref: "/about",
      icon: Sparkles,
    },
    {
      title: "Services CMS",
      desc: "Capabilities & Start Project flow",
      href: "/admin/dashboard/services",
      publicHref: "/services",
      icon: Globe,
    },
    {
      title: "Website Settings",
      desc: "Brand, contact, socials & SEO",
      href: "/admin/dashboard/settings",
      publicHref: "/contact",
      icon: Settings,
    },
  ];

  const quickLinks = [
    { label: "Home CMS Editor", href: "/admin/dashboard/home" },
    { label: "About Us CMS Editor", href: "/admin/dashboard/about" },
    { label: "Services CMS Editor", href: "/admin/dashboard/services" },
    { label: "Start Project Form Leads", href: "/admin/dashboard/projects" },
    { label: "Enroll Form Submissions", href: "/admin/dashboard/enrollments" },
    { label: "Contact Us Messages", href: "/admin/dashboard/contact" },
    { label: "Career Applications", href: "/admin/dashboard/careers" },
    { label: "Website Settings", href: "/admin/dashboard/settings" },
    { label: "Admin Profile & Security", href: "/admin/dashboard/security" },
  ];

  const pct = (n: number) =>
    totalSubmissions > 0 ? Math.round((n / totalSubmissions) * 100) : 0;

  return (
    <div className="relative space-y-6 min-w-0 rounded-[30px] bg-gradient-to-br from-[#e7f1fa] via-[#f5f9fd] to-[#d7e8f7] p-4 sm:p-6 lg:p-7 border border-[#639CC5]/35 shadow-[0_24px_60px_-30px_rgba(3,32,61,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-[#639CC5]/25 blur-3xl sb-ambient-pulse"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#03203D]/12 blur-3xl sb-ambient-pulse-delayed"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60 blur-3xl"
      />

      <style jsx>{`
        @keyframes sbEnter {
          from {
            opacity: 0;
            transform: translateY(14px) scale(0.99);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes sbRowIn {
          from {
            opacity: 0;
            transform: translateX(-8px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes sbShine {
          0% {
            transform: translateX(-160%) skewX(-20deg);
          }
          100% {
            transform: translateX(280%) skewX(-20deg);
          }
        }
        @keyframes sbAmbient {
          0%,
          100% {
            transform: scale(1) translate(0, 0);
            opacity: 0.75;
          }
          50% {
            transform: scale(1.08) translate(10px, -8px);
            opacity: 1;
          }
        }
        .sb-enter {
          animation: sbEnter 560ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .sb-row-in {
          animation: sbRowIn 380ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .sb-ambient-pulse {
          animation: sbAmbient 9s ease-in-out infinite;
        }
        .sb-ambient-pulse-delayed {
          animation: sbAmbient 11s ease-in-out 2s infinite;
        }
        .sb-shine {
          position: relative;
          overflow: hidden;
        }
        .sb-shine::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 44%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.62),
            transparent
          );
          transform: translateX(-170%) skewX(-20deg);
          pointer-events: none;
        }
        .sb-shine:hover::after,
        .group:hover .sb-shine::after {
          animation: sbShine 860ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .sb-enter,
          .sb-row-in,
          .sb-ambient-pulse,
          .sb-ambient-pulse-delayed,
          .sb-shine::after {
            animation: none !important;
          }
        }
      `}</style>

      <header className="sb-enter relative z-10 flex flex-col gap-4 rounded-3xl border border-white/80 bg-white/75 backdrop-blur-xl px-5 py-5 sm:px-6 shadow-[0_14px_34px_-22px_rgba(3,32,61,0.25),inset_0_1px_0_rgba(255,255,255,0.95)] lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#639CC5]/30 bg-[#eef5fc]/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#154573]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#639CC5] shadow-[0_0_8px_rgba(99,156,197,0.9)]" />
            <span>
              {todayInfo.day} • {todayInfo.date}
            </span>
          </div>
          <h1 className="mt-2.5 text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#03203D] leading-tight">
            Welcome to SynthBit Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#03203D]/70 max-w-2xl">
            Manage content sections, global settings, and incoming submissions
            from one workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="sb-shine group inline-flex items-center gap-1.5 rounded-full border border-[#639CC5]/40 bg-white/90 px-4 py-2 text-xs font-semibold text-[#03203D] shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#03203D] hover:bg-white hover:shadow-[0_12px_24px_-12px_rgba(3,32,61,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639CC5]"
          >
            <span>Public Site</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#1d5488] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <button
            type="button"
            onClick={handleSync}
            disabled={isRefreshing}
            className="sb-shine group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#03203D] via-[#0d355e] to-[#1d5488] px-4.5 py-2 text-xs font-semibold text-white shadow-[0_12px_26px_-10px_rgba(3,32,61,0.6),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_32px_-10px_rgba(3,32,61,0.72)] active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639CC5] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-180 ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
            <span>{isRefreshing ? "Syncing..." : lastSyncedLabel}</span>
          </button>
        </div>
      </header>

      <section
        style={{ animationDelay: "80ms" }}
        className="sb-enter relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-4"
      >
        <div className="sb-shine group xl:col-span-4 relative overflow-hidden rounded-3xl border border-white/85 bg-gradient-to-br from-white/95 via-[#f2f8fe]/90 to-[#dcebfa]/85 backdrop-blur-xl p-6 flex flex-col justify-between shadow-[0_18px_40px_-24px_rgba(3,32,61,0.34),inset_0_1px_0_rgba(255,255,255,1)] transition-all duration-300 hover:-translate-y-1 hover:border-[#639CC5]/70 hover:shadow-[0_26px_50px_-22px_rgba(3,32,61,0.38)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#639CC5]/20 blur-2xl transition-transform duration-500 group-hover:scale-125"
          />
          <div className="relative">
            <span className="inline-flex items-center rounded-full bg-gradient-to-r from-[#03203D] to-[#174878] px-3 py-1 text-[11px] font-bold tracking-wide text-white shadow-xs">
              Total Pipeline
            </span>
            <div className="mt-4 flex items-baseline gap-3">
              <AnimatedCounter
                value={totalSubmissions}
                className="text-5xl font-black tracking-tight text-[#03203D] tabular-nums transition-transform duration-300 group-hover:translate-x-1"
              />
              <span className="text-xs font-semibold text-[#1d5488]">
                submissions
              </span>
            </div>
          </div>

          <div className="relative mt-6 space-y-2">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#03203D]/10 ring-1 ring-white/80">
              {totalSubmissions > 0 && (
                <>
                  <div
                    style={{ width: `${Math.max(4, pct(counts.inquiries))}%` }}
                    className="bg-[#03203D] transition-all duration-700 ease-out"
                  />
                  <div
                    style={{ width: `${Math.max(4, pct(counts.messages))}%` }}
                    className="bg-[#639CC5] transition-all duration-700 ease-out"
                  />
                  <div
                    style={{ width: `${Math.max(4, pct(counts.enrollments))}%` }}
                    className="bg-[#1d5488] transition-all duration-700 ease-out"
                  />
                  <div
                    style={{
                      width: `${Math.max(4, pct(counts.applications))}%`,
                    }}
                    className="bg-[#9ec3df] transition-all duration-700 ease-out"
                  />
                </>
              )}
            </div>
            <div className="flex justify-between text-[11px] font-medium text-[#03203D]/70 tabular-nums">
              <span>{pct(counts.inquiries)}% projects</span>
              <span>{pct(counts.messages)}% messages</span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {statItems.map((item) => {
            const Icon = item.icon;
            const share = pct(item.value);
            const circumference = 2 * Math.PI * 16;
            const dashOffset = ringsReady
              ? circumference - (share / 100) * circumference
              : circumference;

            return (
              <Link
                key={item.key}
                href={item.href}
                className="sb-shine group relative flex items-center justify-between gap-4 rounded-3xl border border-white/85 bg-white/82 backdrop-blur-xl px-5 py-4.5 shadow-[0_14px_32px_-22px_rgba(3,32,61,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] transition-all duration-300 hover:-translate-y-1 hover:border-[#639CC5]/70 hover:bg-white/95 hover:shadow-[0_24px_44px_-20px_rgba(3,32,61,0.34)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639CC5]"
              >
                <div className="min-w-0 flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#639CC5]/35 bg-gradient-to-br from-[#eef6fd] to-[#dcebfa] text-[#03203D] shadow-xs transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:border-[#03203D] group-hover:from-[#03203D] group-hover:to-[#1d5488] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#03203D]/70 group-hover:text-[#03203D] transition-colors">
                      {item.label}
                    </div>
                    <div className="mt-0.5 flex items-baseline gap-2">
                      <AnimatedCounter
                        value={item.value}
                        className="text-2xl font-black text-[#03203D] tabular-nums"
                      />
                      <span className="text-[11px] text-slate-500 truncate">
                        {item.sub}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <div className="relative h-11 w-11 flex items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-105">
                    <svg className="h-11 w-11 -rotate-90" viewBox="0 0 40 40">
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        fill="none"
                        stroke="#dbe9f6"
                        strokeWidth="3"
                      />
                      <circle
                        cx="20"
                        cy="20"
                        r="16"
                        fill="none"
                        stroke="#03203D"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        className="transition-[stroke-dashoffset] duration-700 ease-out group-hover:stroke-[#1d5488]"
                      />
                    </svg>
                    <span className="absolute text-[10px] font-extrabold text-[#03203D] tabular-nums">
                      {share}%
                    </span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#639CC5] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#03203D]" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section
        style={{ animationDelay: "160ms" }}
        className="sb-enter relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
      >
        <div className="lg:col-span-7 rounded-3xl border border-white/85 bg-white/82 backdrop-blur-xl p-5 sm:p-6 min-w-0 shadow-[0_16px_36px_-24px_rgba(3,32,61,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]">
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-[#639CC5]/20">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#eef5fc] text-[#1d5488] ring-1 ring-[#639CC5]/25">
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </span>
              <h2 className="text-sm font-extrabold text-[#03203D]">
                Recent Activity
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#eef5fc]/85 p-1 ring-1 ring-[#639CC5]/20">
              {(["all", "Project", "Enroll", "Contact", "Career"] as const).map(
                (tag) => {
                  const active = activityFilter === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActivityFilter(tag)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639CC5] ${
                        active
                          ? "bg-gradient-to-r from-[#03203D] to-[#174878] text-white shadow-xs"
                          : "text-[#03203D]/75 hover:bg-white hover:text-[#03203D]"
                      }`}
                    >
                      {tag === "all" ? "All" : tag}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div key={activityFilter} className="mt-2.5">
            {recentActivity.length === 0 ? (
              <p className="sb-row-in py-10 text-center text-sm text-slate-500">
                No submissions match this filter yet.
              </p>
            ) : (
              <div className="divide-y divide-[#639CC5]/15">
                {recentActivity.map((act, index) => (
                  <Link
                    key={act.id}
                    href={act.href}
                    style={{ animationDelay: `${index * 35}ms` }}
                    className="sb-row-in group relative flex items-center justify-between gap-4 py-3 px-3 rounded-2xl transition-all duration-300 hover:translate-x-1.5 hover:bg-[#eef5fc]/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639CC5]"
                  >
                    <div className="min-w-0 flex items-center gap-3">
                      <span className="shrink-0 rounded-full border border-[#639CC5]/35 bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#03203D] transition-colors duration-200 group-hover:border-[#03203D] group-hover:bg-[#03203D] group-hover:text-white">
                        {act.badge}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#03203D] truncate">
                          {act.title}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {act.sub}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0 tabular-nums transition-colors group-hover:text-[#03203D]">
                      {formatAdminDate(act.date)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4 min-w-0">
          <div className="rounded-3xl border border-white/85 bg-white/82 backdrop-blur-xl p-5 shadow-[0_16px_36px_-24px_rgba(3,32,61,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]">
            <h2 className="text-sm font-extrabold text-[#03203D] mb-3.5">
              CMS Editors
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cmsModules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.title}
                    className="sb-shine group rounded-2xl border border-[#639CC5]/25 bg-gradient-to-b from-white/95 to-[#f1f7fd]/90 p-3.5 shadow-2xs transition-all duration-300 hover:-translate-y-1 hover:border-[#639CC5]/75 hover:bg-white hover:shadow-[0_16px_30px_-18px_rgba(3,32,61,0.3)]"
                  >
                    <Link
                      href={mod.href}
                      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639CC5] rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eef5fc] text-[#03203D] ring-1 ring-[#639CC5]/25 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 group-hover:bg-[#03203D] group-hover:text-white">
                          <Icon className="h-4 w-4" />
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#639CC5] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#03203D]" />
                      </div>
                      <div className="mt-2.5 text-xs font-extrabold text-[#03203D]">
                        {mod.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 line-clamp-1">
                        {mod.desc}
                      </div>
                    </Link>
                    <div className="mt-2.5 pt-2 border-t border-[#639CC5]/15 flex justify-end">
                      <Link
                        href={mod.publicHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/live inline-flex items-center gap-0.5 text-[10px] font-bold text-[#1d5488] hover:text-[#03203D] transition-colors"
                      >
                        <span>Live page</span>
                        <span className="transition-transform duration-200 group-hover/live:translate-x-0.5">
                          →
                        </span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border border-white/85 bg-white/82 backdrop-blur-xl p-5 shadow-[0_16px_36px_-24px_rgba(3,32,61,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]">
            <h2 className="text-sm font-extrabold text-[#03203D] mb-2.5">
              Directory
            </h2>
            <div className="space-y-1">
              {quickLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="group flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#03203D] transition-all duration-200 hover:translate-x-1 hover:bg-[#eef5fc]/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639CC5]"
                >
                  <span className="truncate">{link.label}</span>
                  <span className="text-[#639CC5] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#03203D]">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function AdminDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [ready, setReady] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);
  const [searchQuery] = useState("");
  const [hero, setHero] = useState<HeroContent>(DEFAULT_HERO);
  const [homePage, setHomePage] = useState<Partial<HomePageCmsPayload>>({});
  const [servicesPage, setServicesPage] = useState<
    Partial<ServicesPageCmsPayload>
  >({});
  const [settings, setSettings] = useState<SocialSettings>(DEFAULT_SETTINGS);
  const [submissions, setSubmissions] =
    useState<SubmissionsPayload>(EMPTY_SUBMISSIONS);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<AdminFeedback>(null);

  const refreshAll = useCallback(async () => {
    const [
      homePageRes,
      heroRes,
      servicesPageRes,
      startProjectRes,
      settingsRes,
      subsRes,
    ] = await Promise.all([
      fetch("/api/admin/content?key=home-page", {
        credentials: "include",
        cache: "no-store",
      }),
      fetch("/api/admin/content?key=home-hero", {
        credentials: "include",
        cache: "no-store",
      }),
      fetch("/api/admin/content?key=services-page", {
        credentials: "include",
        cache: "no-store",
      }),
      fetch("/api/admin/content?key=start-project-page", {
        credentials: "include",
        cache: "no-store",
      }),
      fetch("/api/admin/content?key=settings", {
        credentials: "include",
        cache: "no-store",
      }),
      fetch("/api/admin/submissions", {
        credentials: "include",
        cache: "no-store",
      }),
    ]);

    void startProjectRes;

    let loadedHero: HeroContent | null = null;

    if (homePageRes.ok) {
      const json = await homePageRes.json().catch(() => null);
      const payload = json?.data?.payload as
        | Partial<HomePageCmsPayload>
        | null
        | undefined;
      if (payload && typeof payload === "object") {
        setHomePage(payload);
        if (payload.hero) {
          loadedHero = { ...DEFAULT_HERO, ...payload.hero };
        }
      }
    }

    if (heroRes.ok) {
      const json = await heroRes.json().catch(() => null);
      if (json?.data?.payload) {
        loadedHero = {
          ...DEFAULT_HERO,
          ...(loadedHero ?? {}),
          ...json.data.payload,
        };
      }
    }

    if (loadedHero) {
      setHero(loadedHero);
    }

    if (servicesPageRes.ok) {
      const json = await servicesPageRes.json().catch(() => null);
      const payload = json?.data?.payload as
        | Partial<ServicesPageCmsPayload>
        | null
        | undefined;
      if (payload && typeof payload === "object") {
        setServicesPage(payload);
      }
    }

    if (settingsRes.ok) {
      const json = await settingsRes.json().catch(() => null);
      const raw = json?.data?.payload as
        | Partial<Record<string, unknown>>
        | null
        | undefined;
      if (raw && typeof raw === "object") {
        setSettings({
          facebook:
            typeof raw.facebook === "string"
              ? raw.facebook
              : DEFAULT_SETTINGS.facebook,
          instagram:
            typeof raw.instagram === "string"
              ? raw.instagram
              : DEFAULT_SETTINGS.instagram,
          tiktok:
            typeof raw.tiktok === "string"
              ? raw.tiktok
              : DEFAULT_SETTINGS.tiktok,
        });
      }
    }

    if (subsRes.ok) {
      const json = await subsRes.json().catch(() => null);
      const rawData =
        json?.data && typeof json.data === "object"
          ? (json.data as Record<string, unknown>)
          : json && typeof json === "object"
            ? (json as Record<string, unknown>)
            : null;

      if (rawData) {
        setSubmissions({
          enrollments: pickSubmissionArray(rawData, ["enrollments", "enroll"]),
          messages: pickSubmissionArray(rawData, [
            "messages",
            "contacts",
            "contact",
          ]),
          applications: pickSubmissionArray(rawData, [
            "applications",
            "careers",
            "career",
          ]),
          inquiries: pickSubmissionArray(rawData, [
            "inquiries",
            "projects",
            "project",
          ]),
        });
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth", { credentials: "include", cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          router.replace("/admin");
          return;
        }
        await refreshAll();
        if (active) setReady(true);
      })
      .catch(() => {
        if (active) router.replace("/admin");
      });

    return () => {
      active = false;
    };
  }, [refreshAll, router]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  const publishContent = useCallback(
    async (key: ContentKey, payload: unknown): Promise<boolean> => {
      setSaving(true);
      try {
        const res = await fetch("/api/admin/content", {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, payload }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          if (key !== "home-page") {
            setFeedback({
              type: "err",
              text: data?.message || "Failed to publish content.",
            });
          }
          return false;
        }
        if (key !== "home-page") {
          setFeedback({
            type: "ok",
            text: `Published "${key}" successfully.`,
          });
        }
        return true;
      } catch {
        if (key !== "home-page") {
          setFeedback({
            type: "err",
            text: "Network error while publishing content.",
          });
        }
        return false;
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const handleSignOut = useCallback(async () => {
    await fetch("/api/admin/auth", {
      method: "DELETE",
      credentials: "include",
    }).catch(() => null);
    router.replace("/admin");
    router.refresh();
  }, [router]);

  if (!ready) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F4F8FB] text-sm font-semibold text-[#03203D]/70">
        Loading SynthBit Admin Portal...
      </div>
    );
  }

  const isRootDashboard = pathname === "/admin/dashboard";

  const sidebarContent = (
    <div className="sb-admin-font flex h-full flex-col justify-between bg-gradient-to-b from-white via-[#F9FCFF] to-[#EEF5FC]">
      <style>{`
        .sb-admin-font {
          font-family: 'Manrope', sans-serif;
        }
        .sb-admin-nav-item {
          position: relative;
          overflow: hidden;
          transition:
            transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
            background-color 0.24s ease,
            color 0.24s ease,
            box-shadow 0.24s ease;
        }
        .sb-admin-nav-item::before {
          content: "";
          position: absolute;
          left: 0;
          top: 16%;
          bottom: 16%;
          width: 3.5px;
          border-radius: 0 999px 999px 0;
          background: linear-gradient(180deg, #03203D 0%, #2B638E 55%, #639CC5 100%);
          box-shadow: 0 0 10px rgba(99, 156, 197, 0.7);
          transform: scaleY(0);
          transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .sb-admin-nav-item:hover {
          transform: translateX(5px);
        }
        .sb-admin-nav-item:hover::before {
          transform: scaleY(1);
        }
      `}</style>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex h-24 shrink-0 items-center justify-between border-b border-[#639CC5]/20 bg-white px-5">
          <Link
            href="/admin/dashboard"
            className="group flex min-w-0 items-center"
          >
            {!logoBroken ? (
              <img
                src="/images/synthbit-logo.jpg"
                alt="SynthBit Group Pvt. Ltd."
                onError={() => setLogoBroken(true)}
                className="h-16 w-auto max-w-[230px] object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]"
              />
            ) : (
              <span className="text-xl font-extrabold tracking-tight text-[#03203D]">
                SynthBit
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="rounded-xl p-2 text-[#03203D]/70 hover:bg-[#E6EFF6] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 pt-4 pb-2 text-[11.5px] font-extrabold uppercase tracking-[0.26em] text-[#2B638E]">
          Admin Portal
        </div>

        <nav className="space-y-1.5 px-3.5 pb-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`sb-admin-nav-item group flex items-center gap-3.5 rounded-2xl px-4 py-2.5 text-[15px] font-bold tracking-[-0.015em] ${
                  isActive
                    ? "bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] text-white shadow-[0_12px_24px_-10px_rgba(3,32,61,0.72)]"
                    : "text-[#03203D]/80 hover:bg-white hover:text-[#03203D] hover:shadow-[0_10px_22px_-14px_rgba(3,32,61,0.34)]"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 ${
                    isActive
                      ? "bg-white/18 text-white"
                      : "bg-[#E6EFF6] text-[#2B638E] group-hover:bg-[#03203D] group-hover:text-white"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="shrink-0 border-t border-[#639CC5]/20 bg-white/90 p-3.5">
        <button
          type="button"
          onClick={handleSignOut}
          className="sb-admin-nav-item group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-red-200/90 bg-white px-4 py-3 text-[15px] font-extrabold text-red-600 shadow-2xs transition hover:border-red-300 hover:bg-red-50 hover:shadow-[0_10px_22px_-14px_rgba(220,38,38,0.45)]"
        >
          <LogOut className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <AdminContext.Provider
      value={{
        searchQuery,
        hero,
        setHero,
        homePage,
        setHomePage,
        servicesPage,
        setServicesPage,
        settings,
        setSettings,
        submissions,
        saving,
        feedback,
        setFeedback,
        publishContent,
        refreshAll,
        handleSignOut,
      }}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&display=swap"
      />
      <div className="sb-admin-font fixed inset-0 z-50 m-0 flex h-screen w-full overflow-hidden bg-[#F4F8FB] p-0 text-[#03203D]">
        <aside className="hidden h-full w-80 shrink-0 border-r border-[#639CC5]/25 lg:block">
          {sidebarContent}
        </aside>

        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#03203D]/40 backdrop-blur-[1px]"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside className="relative z-10 h-full w-80 max-w-[85vw] border-r border-[#639CC5]/25 shadow-2xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <header className="flex h-20 shrink-0 items-center justify-between gap-4 border-b border-[#639CC5]/25 bg-white/95 px-5 backdrop-blur sm:px-7">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
                className="shrink-0 rounded-2xl border border-[#639CC5]/35 bg-[#F4F8FB] p-2.5 text-[#03203D] transition hover:scale-105 hover:bg-[#E6EFF6] lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                aria-label="Notifications"
                className="cursor-pointer rounded-full p-2.5 text-[#2B638E] transition hover:scale-110 hover:bg-[#E6EFF6]"
              >
                <Bell className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-3 border-l border-[#639CC5]/25 pl-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#03203D] to-[#639CC5] text-xs font-extrabold text-white shadow-sm">
                  SB
                </div>
                <div className="hidden text-left leading-tight sm:block">
                  <div className="text-xs font-extrabold text-[#03203D]">
                    SynthBit Admin
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Authenticated
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7 lg:px-8">
            {isRootDashboard ? (
              <DashboardOverviewContent
                submissions={submissions}
                refreshAll={refreshAll}
              />
            ) : (
              children
            )}
          </main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}