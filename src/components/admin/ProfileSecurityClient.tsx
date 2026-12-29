"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock,
  Home,
  Mail,
  Phone,
  Shield,
  User,
} from "lucide-react";
import { ProfileInformationCard } from "../../components/admin/ProfileInformationCard";
import { SecuritySettingsCard } from "@/components/admin/SecuritySettingsCard";
import type {
  AdminProfileState,
  SecurityActivityItem,
} from "@/types/admin";

export type { AdminProfileState, SecurityActivityItem };

export default function ProfileSecurityClient({
  initialAdmin,
}: {
  initialAdmin: AdminProfileState;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "security">("profile");
  const [profile, setProfile] = useState<AdminProfileState>(initialAdmin);
  const [loginAlertsEnabled, setLoginAlertsEnabled] = useState<boolean>(
    initialAdmin.loginAlertsEnabled ?? true
  );
  const [activities, setActivities] = useState<SecurityActivityItem[]>([]);

  useEffect(() => {
    setProfile((prev) => ({
      ...prev,
      ...initialAdmin,
      avatarUrl: initialAdmin.avatarUrl ?? prev.avatarUrl,
    }));
    if (typeof initialAdmin.loginAlertsEnabled === "boolean") {
      setLoginAlertsEnabled(initialAdmin.loginAlertsEnabled);
    }
  }, [initialAdmin]);

  const loadSecurityData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/security", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        twoFactorEnabled?: boolean;
        loginAlertsEnabled?: boolean;
        activities?: SecurityActivityItem[];
      };
      if (typeof data.twoFactorEnabled === "boolean") {
        const enabled = data.twoFactorEnabled;
        setProfile((prev) => ({ ...prev, twoFactorEnabled: enabled }));
      }
      if (typeof data.loginAlertsEnabled === "boolean") {
        setLoginAlertsEnabled(data.loginAlertsEnabled);
      }
      if (Array.isArray(data.activities)) {
        setActivities(data.activities);
      }
    } catch {
      // keep existing state on transient error
    }
  }, []);

  useEffect(() => {
    void loadSecurityData();
  }, [loadSecurityData]);

  const handleProfileChange = useCallback((patch: Partial<AdminProfileState>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggle2FA = useCallback(
    async (enabled: boolean) => {
      setProfile((prev) => ({ ...prev, twoFactorEnabled: enabled }));
      try {
        const res = await fetch("/api/admin/security/twofactor", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ enabled }),
        });
        if (!res.ok) {
          setProfile((prev) => ({ ...prev, twoFactorEnabled: !enabled }));
          throw new Error("Failed to toggle two-factor authentication.");
        }
        const data = (await res.json().catch(() => null)) as {
          twoFactorEnabled?: boolean;
        } | null;
        if (typeof data?.twoFactorEnabled === "boolean") {
          const nextEnabled = data.twoFactorEnabled;
          setProfile((prev) => ({ ...prev, twoFactorEnabled: nextEnabled }));
        }
        await loadSecurityData();
        router.refresh();
      } catch (err) {
        setProfile((prev) => ({ ...prev, twoFactorEnabled: !enabled }));
        throw err;
      }
    },
    [loadSecurityData, router]
  );

  const handleToggleLoginAlerts = useCallback(
    async (enabled: boolean) => {
      const prev = loginAlertsEnabled;
      setLoginAlertsEnabled(enabled);
      try {
        const res = await fetch("/api/admin/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ loginAlertsEnabled: enabled }),
        });
        if (!res.ok) {
          setLoginAlertsEnabled(prev);
        }
      } catch {
        setLoginAlertsEnabled(prev);
      }
    },
    [loginAlertsEnabled]
  );

  const handlePasswordUpdated = useCallback(async () => {
    await loadSecurityData();
    router.refresh();
  }, [loadSecurityData, router]);

  const openSecurityTab = useCallback(() => {
    setActiveTab("security");
    void loadSecurityData();
  }, [loadSecurityData]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6">
      <div className="mb-6">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          <Home className="h-3.5 w-3.5" />
          <span>Admin</span>
          <span>&gt;</span>
          <span className="text-slate-600">
            {activeTab === "profile" ? "Profile & Security" : "Security Settings"}
          </span>
        </div>

        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
          {activeTab === "profile"
            ? "Admin Profile & Security"
            : "Security Settings"}
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          {activeTab === "profile"
            ? "Manage your profile information and account security settings"
            : "Keep your account safe with advanced security options and monitoring."}
        </p>
      </div>

      <div className="mb-6 inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === "profile"
              ? "bg-[#0f3b66] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <User className="h-4 w-4" />
          Profile Settings
        </button>
        <button
          type="button"
          onClick={openSecurityTab}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === "security"
              ? "bg-[#0f3b66] text-white shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Shield className="h-4 w-4" />
          Security Settings
        </button>
      </div>

      {activeTab === "profile" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ProfileInformationCard
              profile={profile}
              onChange={handleProfileChange}
              onSaved={() => router.refresh()}
            />
          </div>
          <div className="lg:col-span-5">
            <ProfileSummaryPanel
              profile={profile}
              loginAlertsEnabled={loginAlertsEnabled}
              recentActivity={activities[0]}
              onOpenSecurity={openSecurityTab}
            />
          </div>
        </div>
      ) : (
        <SecuritySettingsCard
          profile={profile}
          onToggle2FA={handleToggle2FA}
          loginAlertsEnabled={loginAlertsEnabled}
          onToggleLoginAlerts={handleToggleLoginAlerts}
          onPasswordUpdated={handlePasswordUpdated}
          activities={activities}
        />
      )}
    </div>
  );
}

function ProfileSummaryPanel({
  profile,
  loginAlertsEnabled,
  recentActivity,
  onOpenSecurity,
}: {
  profile: AdminProfileState;
  loginAlertsEnabled: boolean;
  recentActivity?: SecurityActivityItem;
  onOpenSecurity: () => void;
}) {
  const initials = useMemo(() => {
    const parts = profile.fullName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "SA";
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");
  }, [profile.fullName]);

  const completion = useMemo(() => {
    const fields = [
      profile.fullName.trim(),
      profile.email.trim(),
      profile.phoneNumber.trim(),
      profile.role.trim(),
      profile.bio.trim(),
      profile.avatarUrl.trim(),
    ];
    const filled = fields.filter(Boolean).length;
    return {
      filled,
      total: fields.length,
      percent: Math.round((filled / fields.length) * 100),
    };
  }, [profile]);

  return (
    <aside className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Profile Overview
        </h2>
        <p className="text-xs text-slate-500">
          Live snapshot of your admin identity and account readiness.
        </p>
      </div>

      {/* Identity header */}
      <div className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt={profile.fullName}
            className="h-12 w-12 rounded-full object-cover ring-2 ring-white"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0f3b66] text-sm font-semibold text-white">
            {initials}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">
            {profile.fullName || "System Admin"}
          </p>
          <p className="truncate text-xs text-slate-500">{profile.email}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-700">
              {profile.role}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                profile.accountStatus === "Active"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {profile.accountStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Profile completion */}
      <div className="rounded-xl border border-slate-200/80 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-800">
            Profile Completeness
          </span>
          <span className="font-semibold text-[#0f3b66]">
            {completion.percent}% ({completion.filled}/{completion.total})
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0f3b66] transition-all duration-300"
            style={{ width: `${completion.percent}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-slate-500">
          {completion.percent === 100
            ? "All profile fields and avatar are configured."
            : "Add any missing contact details, bio, or avatar photo."}
        </p>
      </div>

      {/* Contact & session metadata */}
      <div className="space-y-2.5 rounded-xl border border-slate-200/80 p-4 text-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-slate-500">
            <Mail className="h-3.5 w-3.5 text-slate-400" />
            Email
          </span>
          <span className="truncate font-medium text-slate-800">
            {profile.email || "Not set"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-slate-500">
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            Phone
          </span>
          <span className="font-medium text-slate-800">
            {profile.phoneNumber || "Not set"}
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-slate-500">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            Last Login
          </span>
          <span className="text-right font-medium text-slate-800">
            {profile.lastLoginAt}
          </span>
        </div>
      </div>

      {/* Read-only security posture + jump link */}
      <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="flex items-center gap-1.5 font-semibold text-slate-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Security Posture
          </span>
          <button
            type="button"
            onClick={onOpenSecurity}
            className="inline-flex items-center gap-1 font-medium text-[#0f3b66] hover:underline"
          >
            Security tab
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
          <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2">
            <p className="text-slate-400">2FA Status</p>
            <p className="mt-0.5 font-semibold text-slate-800">
              {profile.twoFactorEnabled ? "Enabled" : "Disabled"}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2">
            <p className="flex items-center gap-1 text-slate-400">
              <Bell className="h-3 w-3" />
              Login Alerts
            </p>
            <p className="mt-0.5 font-semibold text-slate-800">
              {loginAlertsEnabled ? "Enabled" : "Disabled"}
            </p>
          </div>
        </div>

        {recentActivity && (
          <p className="mt-3 truncate text-[11px] text-slate-500">
            Latest event:{" "}
            <span className="font-medium text-slate-700">
              {recentActivity.title}
            </span>
          </p>
        )}
      </div>
    </aside>
  );
}