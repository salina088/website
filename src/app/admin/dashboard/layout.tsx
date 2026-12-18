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

export default function AdminDashboardLayout({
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
  const [settings, setSettings] = useState<SocialSettings>(DEFAULT_SETTINGS);
  const [submissions, setSubmissions] = useState<SubmissionsPayload>(EMPTY_SUBMISSIONS);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<AdminFeedback>(null);

  const refreshAll = useCallback(async () => {
    const [homePageRes, heroRes, settingsRes, subsRes] = await Promise.all([
      fetch("/api/admin/content?key=home-page", { credentials: "include", cache: "no-store" }),
      fetch("/api/admin/content?key=home-hero", { credentials: "include", cache: "no-store" }),
      fetch("/api/admin/content?key=settings", { credentials: "include", cache: "no-store" }),
      fetch("/api/admin/submissions", { credentials: "include", cache: "no-store" }),
    ]);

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
  }, [router]);

  if (!ready) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#F4F8FB] text-sm font-medium text-[#03203D]/70">
        Loading SynthBit Admin Portal...
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#639CC5]/25 bg-gradient-to-r from-[#F4F8FB] to-white shrink-0">
          <Link href="/admin/dashboard" className="flex items-center gap-2 min-w-0">
            {!logoBroken ? (
              <img
                src="/images/synthbit-logo.jpg"
                alt="SynthBit Group Pvt. Ltd."
                onError={() => setLogoBroken(true)}
                className="h-10 w-auto max-w-[172px] object-contain mix-blend-multiply"
              />
            ) : (
              <span className="font-[family-name:var(--font-heading)] text-base font-extrabold tracking-tight text-[#03203D]">
                SynthBit
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="lg:hidden p-1.5 rounded-lg text-[#03203D]/70 hover:bg-[#E6EFF6]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 pt-3 pb-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#2B638E]">
          Admin Portal
        </div>

        <nav className="px-3 pb-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-[#03203D] to-[#2B638E] text-white shadow-sm"
                    : "text-[#03203D]/75 hover:bg-[#E6EFF6]/80 hover:text-[#03203D]"
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-[#639CC5]"}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-[#639CC5]/20 shrink-0 bg-[#F4F8FB]/60">
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-600 bg-white border border-red-200/80 hover:bg-red-50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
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
      <div className="fixed inset-0 z-50 w-full h-screen overflow-hidden bg-[#F4F8FB] text-[#03203D] flex m-0 p-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-[#639CC5]/25 h-full">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#03203D]/40 backdrop-blur-[1px]"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] h-full border-r border-[#639CC5]/25 shadow-xl">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Right Column */}
        <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
          <header className="h-16 shrink-0 bg-white/95 backdrop-blur border-b border-[#639CC5]/25 px-4 sm:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open navigation"
                className="lg:hidden p-2 rounded-xl border border-[#639CC5]/35 bg-[#F4F8FB] text-[#03203D] hover:bg-[#E6EFF6] shrink-0"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="relative w-full max-w-md">
                <Search className="w-4 h-4 text-[#639CC5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search submissions, emails, courses, roles..."
                  className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F4F8FB] border border-[#639CC5]/30 text-xs text-[#03203D] focus:outline-none focus:ring-2 focus:ring-[#639CC5] focus:bg-white transition"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                aria-label="Notifications"
                className="p-2 rounded-full text-[#2B638E] hover:bg-[#E6EFF6] transition cursor-pointer"
              >
                <Bell className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2.5 pl-2.5 border-l border-[#639CC5]/25">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#03203D] to-[#639CC5] text-white text-xs font-extrabold flex items-center justify-center shadow-xs">
                  SB
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-[#03203D]">SynthBit Admin</div>
                  <div className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Authenticated
                  </div>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 min-w-0 overflow-y-auto px-4 sm:px-6 lg:px-7 py-4">
            {feedback && (
              <div
                className={`mb-4 px-4 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-4 shadow-xs ${
                  feedback.type === "ok"
                    ? "bg-emerald-50/90 border-emerald-200 text-emerald-900"
                    : "bg-red-50/90 border-red-200 text-red-800"
                }`}
              >
                <span className="min-w-0">{feedback.text}</span>
                <button
                  type="button"
                  onClick={() => setFeedback(null)}
                  className="text-[11px] font-bold underline shrink-0 cursor-pointer"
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