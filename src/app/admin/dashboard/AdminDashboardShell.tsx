"use client";

import React, { useCallback, useEffect, useState } from "react";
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
  Search,
  Bell,
  LogOut,
  CheckCircle2,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  AdminContext,
  DEFAULT_HERO,
  DEFAULT_SETTINGS,
  EMPTY_SUBMISSIONS,
  type AdminFeedback,
  type ContentKey,
  type HeroContent,
  type HomePageCmsPayload,
  type SocialSettings,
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
  { label: "Enrollments", href: "/admin/dashboard/enrollments", icon: GraduationCap },
  { label: "Careers", href: "/admin/dashboard/careers", icon: Briefcase },
  { label: "Contact Us", href: "/admin/dashboard/contact", icon: Mail },
  { label: "Start Project", href: "/admin/dashboard/projects", icon: FolderKanban },
  { label: "Website Settings", href: "/admin/dashboard/settings", icon: Settings },
  { label: "Admin Profile & Security", href: "/admin/dashboard/security", icon: ShieldCheck },
];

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
  const [searchQuery, setSearchQuery] = useState("");
  const [hero, setHero] = useState<HeroContent>(DEFAULT_HERO);
  const [homePage, setHomePage] = useState<Partial<HomePageCmsPayload>>({});
  const [servicesPage, setServicesPage] = useState<Partial<ServicesPageCmsPayload>>({});
  const [settings, setSettings] = useState<SocialSettings>(DEFAULT_SETTINGS);
  const [submissions, setSubmissions] = useState<SubmissionsPayload>(EMPTY_SUBMISSIONS);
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
      fetch("/api/admin/content?key=home-page", { credentials: "include", cache: "no-store" }),
      fetch("/api/admin/content?key=home-hero", { credentials: "include", cache: "no-store" }),
      fetch("/api/admin/content?key=services-page", { credentials: "include", cache: "no-store" }),
      fetch("/api/admin/content?key=start-project-page", { credentials: "include", cache: "no-store" }),
      fetch("/api/admin/content?key=settings", { credentials: "include", cache: "no-store" }),
      fetch("/api/admin/submissions", { credentials: "include", cache: "no-store" }),
    ]);

    void startProjectRes;

    let loadedHero: HeroContent | null = null;

    if (homePageRes.ok) {
      const json = await homePageRes.json().catch(() => null);
      const payload = json?.data?.payload as Partial<HomePageCmsPayload> | null | undefined;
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
        loadedHero = { ...DEFAULT_HERO, ...(loadedHero ?? {}), ...json.data.payload };
      }
    }

    if (loadedHero) {
      setHero(loadedHero);
    }

    if (servicesPageRes.ok) {
      const json = await servicesPageRes.json().catch(() => null);
      const payload = json?.data?.payload as Partial<ServicesPageCmsPayload> | null | undefined;
      if (payload && typeof payload === "object") {
        setServicesPage(payload);
      }
    }

    if (settingsRes.ok) {
      const json = await settingsRes.json().catch(() => null);
      if (json?.data?.payload) {
        setSettings({ ...DEFAULT_SETTINGS, ...json.data.payload });
      }
    }

    if (subsRes.ok) {
      const json = await subsRes.json().catch(() => null);
      if (json?.data) {
        setSubmissions({
          enrollments: json.data.enrollments ?? [],
          messages: json.data.messages ?? [],
          applications: json.data.applications ?? [],
          inquiries: json.data.inquiries ?? [],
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
      setFeedback(null);
      try {
        const res = await fetch("/api/admin/content", {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ key, payload }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setFeedback({
            type: "err",
            text: data?.message || "Failed to publish content.",
          });
          return false;
        }
        setFeedback({
          type: "ok",
          text: `Published "${key}" successfully.`,
        });
        return true;
      } catch {
        setFeedback({
          type: "err",
          text: "Network error while publishing content.",
        });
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
          <Link href="/admin/dashboard" className="group flex min-w-0 items-center">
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
              (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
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

              <div className="relative w-full max-w-md">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#2B638E]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search submissions, emails, courses, roles..."
                  className="w-full rounded-full border border-[#639CC5]/30 bg-[#F4F8FB] py-2.5 pl-10 pr-4 text-sm font-semibold text-[#03203D] transition focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#639CC5]/20"
                />
              </div>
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
                  <div className="text-xs font-extrabold text-[#03203D]">SynthBit Admin</div>
                  <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Authenticated
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7 lg:px-8">
            {feedback && (
              <div
                className={`mb-5 flex items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-xs font-bold shadow-xs ${
                  feedback.type === "ok"
                    ? "border-emerald-200 bg-emerald-50/90 text-emerald-900"
                    : "border-red-200 bg-red-50/90 text-red-800"
                }`}
              >
                <span className="min-w-0">{feedback.text}</span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="shrink-0 cursor-pointer text-[11px] font-extrabold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {children}
          </main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}