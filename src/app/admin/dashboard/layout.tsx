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
  type LucideIcon,
} from "lucide-react";
import {
  AdminContext,
  DEFAULT_HERO,
  DEFAULT_SETTINGS,
  EMPTY_SUBMISSIONS,
  type AdminFeedback,
  type HeroContent,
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
  const [searchQuery, setSearchQuery] = useState("");
  const [hero, setHero] = useState<HeroContent>(DEFAULT_HERO);
  const [settings, setSettings] = useState<SocialSettings>(DEFAULT_SETTINGS);
  const [submissions, setSubmissions] = useState<SubmissionsPayload>(EMPTY_SUBMISSIONS);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<AdminFeedback>(null);

  const refreshAll = useCallback(async () => {
    const [heroRes, settingsRes, subsRes] = await Promise.all([
      fetch("/api/admin/content?key=home-hero"),
      fetch("/api/admin/content?key=settings"),
      fetch("/api/admin/submissions"),
    ]);

    if (heroRes.ok) {
      const json = await heroRes.json().catch(() => null);
      if (json?.data?.payload) setHero({ ...DEFAULT_HERO, ...json.data.payload });
    }
    if (settingsRes.ok) {
      const json = await settingsRes.json().catch(() => null);
      if (json?.data?.payload) setSettings({ ...DEFAULT_SETTINGS, ...json.data.payload });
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
    fetch("/api/admin/auth")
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
  }, [router, refreshAll]);

  useEffect(() => {
    setFeedback(null);
  }, [pathname]);

  async function publishContent(
    key: "home-hero" | "settings",
    payload: HeroContent | SocialSettings
  ) {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, payload }),
      });
      const data = await res.json().catch(() => ({}));
      setFeedback(
        res.ok
          ? { type: "ok", text: "Changes published to MongoDB." }
          : { type: "err", text: data.message || "Failed to publish changes." }
      );
    } catch {
      setFeedback({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.replace("/admin");
    router.refresh();
  }

  if (!ready) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#f4f7fb] text-sm text-slate-500">
        Loading SynthBit Admin Dashboard...
      </div>
    );
  }

  const totalSubmissions =
    submissions.inquiries.length +
    submissions.enrollments.length +
    submissions.messages.length +
    submissions.applications.length;

  return (
    <AdminContext.Provider
      value={{
        searchQuery,
        hero,
        setHero,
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
      <div className="fixed inset-0 z-40 flex bg-[#f4f7fb] text-slate-900 overflow-hidden">
        <aside className="w-72 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between h-full overflow-hidden">
          <div className="overflow-y-auto">
            <div className="px-6 pt-4 pb-3 border-b border-slate-100">
              <Link href="/" className="inline-block">
                <img
                  src="/images/synthbit-logo.jpg"
                  alt="SynthBit Group Pvt. Ltd."
                  className="h-9 w-auto object-contain mix-blend-multiply"
                />
              </Link>
              <p className="text-[11px] font-medium text-slate-400 mt-1">Admin Portal</p>
            </div>

            <nav className="px-4 py-3 space-y-1.5">
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
                const active =
                  href === "/admin/dashboard"
                    ? pathname === "/admin/dashboard"
                    : pathname?.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
                      active
                        ? "bg-[#eef4fc] text-[#10243d] font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#10243d]"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="px-4 py-3 border-t border-slate-100 space-y-1.5 bg-white shrink-0">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-4 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
            <p className="px-4 text-[11px] text-slate-400">Build • Innovate • Grow</p>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-6 lg:px-8 flex items-center justify-between gap-6">
            <div className="relative w-full max-w-lg">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                name="admin_search"
                autoComplete="off"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search submissions, emails, courses, roles..."
                className="w-full pl-10 pr-4 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#639CC5]"
              />
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <Link
                href="/admin/dashboard"
                className="relative p-2 rounded-full hover:bg-slate-100 text-slate-600"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {totalSubmissions > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#10243d]" />
                )}
              </Link>

              <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                <div className="w-8 h-8 rounded-full bg-[#10243d] text-white text-xs font-bold flex items-center justify-center">
                  SB
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#10243d]">SynthBit Admin</div>
                  <div className="text-[11px] text-slate-400">Authenticated</div>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 min-h-0 overflow-y-auto px-6 lg:px-8 py-4 space-y-4 w-full">
            {feedback && (
              <div
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border ${
                  feedback.type === "ok"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedback.text}</span>
              </div>
            )}
            {children}
          </main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}