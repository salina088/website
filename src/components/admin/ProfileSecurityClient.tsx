"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Home,
  Info,
  Lock,
  Shield,
  User,
} from "lucide-react";
import { ProfileInformationCard } from "@/components/admin/ProfileInformationCard";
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
          return;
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
      } catch {
        setProfile((prev) => ({ ...prev, twoFactorEnabled: !enabled }));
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
          onClick={() => {
            setActiveTab("security");
            void loadSecurityData();
          }}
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
            <CompactSecurityPanel
              profile={profile}
              onToggle2FA={handleToggle2FA}
              onPasswordUpdated={loadSecurityData}
            />
          </div>
        </div>
      ) : (
        <SecuritySettingsCard
          profile={profile}
          onToggle2FA={handleToggle2FA}
          loginAlertsEnabled={loginAlertsEnabled}
          onToggleLoginAlerts={handleToggleLoginAlerts}
          activities={activities}
        />
      )}
    </div>
  );
}

function CompactSecurityPanel({
  profile,
  onToggle2FA,
  onPasswordUpdated,
}: {
  profile: AdminProfileState;
  onToggle2FA: (enabled: boolean) => Promise<void>;
  onPasswordUpdated: () => Promise<void>;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (newPassword.length < 8) {
      setMessage({
        type: "err",
        text: "New password must be at least 8 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: "err", text: "Passwords do not match." });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/security/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        setMessage({
          type: "err",
          text: data.error || "Failed to update password.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage({ type: "ok", text: data.message || "Password updated." });
      await onPasswordUpdated();
    } catch {
      setMessage({
        type: "err",
        text: "Network error while updating password.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <h2 className="text-lg font-semibold text-slate-900">Security Settings</h2>
      <p className="text-xs text-slate-500">
        Manage your password and account security.
      </p>

      <form
        onSubmit={handleChangePassword}
        className="mt-5 rounded-xl border border-slate-200/80 p-4"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f3b66] text-white">
            <Lock className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Change Password
            </h3>
            <p className="text-[11px] text-slate-500">
              Keep your account secure with a strong password.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          <input
            type={showPw ? "text" : "password"}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0f3b66]"
          />
          <input
            type={showPw ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-[#0f3b66]"
          />
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full rounded-lg border border-slate-200 py-2 pr-9 pl-3 text-xs text-slate-900 outline-none focus:border-[#0f3b66]"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              aria-label="Toggle password visibility"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400"
            >
              {showPw ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {message && (
            <p
              className={`text-xs font-medium ${
                message.type === "ok" ? "text-emerald-700" : "text-rose-600"
              }`}
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f3b66] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0c2f52] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {saving ? "Updating..." : "Update Password"}
          </button>
        </div>
      </form>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 p-4">
        <div className="flex items-center gap-2.5">
          <Shield className="h-4 w-4 text-[#0f3b66]" />
          <div>
            <p className="text-xs font-semibold text-slate-900">
              Two-Factor Authentication (2FA)
            </p>
            <p className="text-[11px] text-slate-500">
              Add an extra layer of security to your account.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={profile.twoFactorEnabled}
            onClick={() => void onToggle2FA(!profile.twoFactorEnabled)}
            className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
              profile.twoFactorEnabled ? "bg-[#0f3b66]" : "bg-slate-200"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${
                profile.twoFactorEnabled ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </button>
          <span className="text-[11px] text-slate-500">
            {profile.twoFactorEnabled ? "Enabled" : "Enable 2FA"}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Info className="h-4 w-4 text-slate-400" />
          <span>
            Your account is secure. Last login:{" "}
            <strong className="font-semibold text-slate-800">
              {profile.lastLoginAt}
            </strong>
          </span>
        </div>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
          {profile.accountStatus}
        </span>
      </div>
    </div>
  );
}