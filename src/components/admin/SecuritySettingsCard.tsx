"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Monitor,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import type { AdminProfileState, SecurityActivityItem } from "@/types/admin";

export type { SecurityActivityItem };

interface SecuritySettingsCardProps {
  profile: AdminProfileState;
  onToggle2FA: (enabled: boolean) => void | Promise<void>;
  loginAlertsEnabled?: boolean;
  onToggleLoginAlerts?: (enabled: boolean) => void;
  onPasswordUpdated?: () => void | Promise<void>;
  activities?: SecurityActivityItem[];
  showHeader?: boolean;
}

const DEFAULT_ACTIVITIES: SecurityActivityItem[] = [
  {
    id: "1",
    type: "login",
    title: "Login from Windows (Chrome)",
    subtitle: "192.168.1.10 · Kathmandu, Nepal",
    timestamp: "Dec 18, 2026 · 10:24 AM",
    badge: "Success",
  },
  {
    id: "2",
    type: "password",
    title: "Password changed",
    subtitle: "Your password was updated successfully.",
    timestamp: "Dec 12, 2026 · 02:15 PM",
    badge: "Updated",
  },
  {
    id: "3",
    type: "twofactor",
    title: "2FA enabled",
    subtitle: "Two-factor authentication was turned on.",
    timestamp: "Dec 10, 2026 · 11:32 AM",
    badge: "Completed",
  },
];

function getPasswordStrength(
  pw: string
): "Not set" | "Weak" | "Fair" | "Strong" {
  if (!pw) return "Not set";
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score >= 4) return "Strong";
  if (score >= 2) return "Fair";
  return "Weak";
}

export function SecuritySettingsCard({
  profile,
  onToggle2FA,
  loginAlertsEnabled = true,
  onToggleLoginAlerts,
  onPasswordUpdated,
  activities = DEFAULT_ACTIVITIES,
  showHeader = false,
}: SecuritySettingsCardProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [savingPassword, setSavingPassword] = useState(false);
  const [toggling2FA, setToggling2FA] = useState(false);
  const [manage2FAOpen, setManage2FAOpen] = useState(false);
  const [localAlerts, setLocalAlerts] = useState(loginAlertsEnabled);

  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    setLocalAlerts(loginAlertsEnabled);
  }, [loginAlertsEnabled]);

  const strength = getPasswordStrength(newPassword);
  const isAccountActive = profile.accountStatus !== "Suspended";
  const alertsActive = onToggleLoginAlerts ? loginAlertsEnabled : localAlerts;

  async function handlePasswordUpdate(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setFeedback({ type: "err", text: "Please fill out all password fields." });
      return;
    }
    if (newPassword.length < 8) {
      setFeedback({
        type: "err",
        text: "New password must be at least 8 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFeedback({ type: "err", text: "New passwords do not match." });
      return;
    }

    setSavingPassword(true);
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
        setFeedback({
          type: "err",
          text: data.error || "Failed to update password.",
        });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback({
        type: "ok",
        text: data.message || "Password updated successfully.",
      });
      await onPasswordUpdated?.();
    } catch {
      setFeedback({
        type: "err",
        text: "Network error while updating password.",
      });
    } finally {
      setSavingPassword(false);
    }
  }

  async function handleToggle2FAClick(): Promise<boolean> {
    setFeedback(null);
    setToggling2FA(true);
    try {
      await onToggle2FA(!profile.twoFactorEnabled);
      return true;
    } catch {
      setFeedback({
        type: "err",
        text: "Failed to update two-factor authentication.",
      });
      return false;
    } finally {
      setToggling2FA(false);
    }
  }

  function handleToggleAlerts() {
    const next = !alertsActive;
    setLocalAlerts(next);
    onToggleLoginAlerts?.(next);
  }

  return (
    <div className="space-y-6">
      {showHeader && (
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            <span>Admin</span>
            <span>&gt;</span>
            <span className="text-slate-600">Security Settings</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Security Settings
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Keep your account safe with advanced security options and monitoring.
          </p>
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <form
            onSubmit={handlePasswordUpdate}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f3b66] text-white">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Change Password
                </h2>
                <p className="text-xs text-slate-500">
                  Update your password regularly to keep your account secure.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Current Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter your current password"
                    className="w-full rounded-lg border border-slate-200 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none focus:border-[#0f3b66]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    aria-label="Toggle current password visibility"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showCurrent ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  New Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-lg border border-slate-200 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none focus:border-[#0f3b66]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    aria-label="Toggle new password visibility"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showNew ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Confirm New Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full rounded-lg border border-slate-200 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 outline-none focus:border-[#0f3b66]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label="Toggle confirm password visibility"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirm ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0f3b66] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0c2f52] disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                {savingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0f3b66]">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Two-Factor Authentication (2FA)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Add an extra layer of security to your account.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={profile.twoFactorEnabled}
                  disabled={toggling2FA}
                  onClick={() => void handleToggle2FAClick()}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${
                    profile.twoFactorEnabled ? "bg-[#0f3b66]" : "bg-slate-200"
                  } disabled:opacity-60`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      profile.twoFactorEnabled
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="text-xs font-semibold text-slate-700">
                  {profile.twoFactorEnabled ? "Enabled" : "Disabled"}
                </span>
              </div>
            </div>

            {profile.twoFactorEnabled && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-5 w-5 text-slate-500" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      2FA is currently enabled
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Your account is protected with two-factor authentication.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setManage2FAOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Manage 2FA
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0f3b66]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Security Overview
                </h2>
                <p className="text-xs text-slate-500">
                  Your account security status at a glance.
                </p>
              </div>
            </div>

            <div
              className={`mt-4 flex items-center gap-3 rounded-xl border px-4 py-3 ${
                isAccountActive
                  ? "border-emerald-200/80 bg-emerald-50/70"
                  : "border-amber-200 bg-amber-50"
              }`}
            >
              <CheckCircle2
                className={`h-5 w-5 shrink-0 ${
                  isAccountActive ? "text-emerald-600" : "text-amber-600"
                }`}
              />
              <div>
                <p
                  className={`text-xs font-semibold ${
                    isAccountActive ? "text-emerald-900" : "text-amber-900"
                  }`}
                >
                  {isAccountActive
                    ? "Account Secure"
                    : "Account Attention Needed"}
                </p>
                <p
                  className={`text-[11px] ${
                    isAccountActive ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {isAccountActive
                    ? "No suspicious activity detected."
                    : `Status: ${profile.accountStatus}`}
                </p>
              </div>
            </div>

            <dl className="mt-4 divide-y divide-slate-100 text-xs">
              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2.5 text-slate-600">
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                  Password Strength
                </dt>
                <dd
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    strength === "Strong"
                      ? "bg-emerald-50 text-emerald-700"
                      : strength === "Fair"
                        ? "bg-amber-50 text-amber-700"
                        : strength === "Weak"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {strength}
                </dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2.5 text-slate-600">
                  <Shield className="h-3.5 w-3.5 text-slate-400" />
                  Two-Factor Authentication
                </dt>
                <dd
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    profile.twoFactorEnabled
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {profile.twoFactorEnabled ? "Enabled" : "Disabled"}
                </dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2.5 text-slate-600">
                  <Bell className="h-3.5 w-3.5 text-slate-400" />
                  Login Alerts
                </dt>
                <dd>
                  <button
                    type="button"
                    onClick={handleToggleAlerts}
                    className={`rounded-full px-2.5 py-0.5 font-semibold transition ${
                      alertsActive
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {alertsActive ? "Enabled" : "Off"}
                  </button>
                </dd>
              </div>

              <div className="flex items-center justify-between py-3">
                <dt className="flex items-center gap-2.5 text-slate-600">
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                  Account Activity Monitoring
                </dt>
                <dd className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                  {profile.accountStatus}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Recent Security Activity
                </h2>
                <p className="text-xs text-slate-500">
                  Latest login and account activity.
                </p>
              </div>
            </div>

            <ul className="mt-4 divide-y divide-slate-100">
              {activities.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-3.5 first:pt-1 last:pb-0"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
                      {item.type === "login" ? (
                        <Monitor className="h-4 w-4" />
                      ) : item.type === "password" ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-[10px] text-slate-400">
                      {item.timestamp}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      {item.badge}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {manage2FAOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Manage Two-Factor Authentication
              </h3>
              <button
                type="button"
                onClick={() => setManage2FAOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Your account ({profile.email}) currently has 2FA enabled. You can
              disable it below if you no longer want an extra prompt.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setManage2FAOpen(false)}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                disabled={toggling2FA}
                onClick={async () => {
                  const ok = await handleToggle2FAClick();
                  if (ok) setManage2FAOpen(false);
                }}
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {toggling2FA ? "Disabling..." : "Disable 2FA"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}