"use client";

import { Bell, CheckCircle2, Search } from "lucide-react";

interface AdminTopbarProps {
  fullName: string;
  role: string;
  avatarUrl: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onProfileClick?: () => void;
  onNotificationsClick?: () => void;
  hasUnreadNotifications?: boolean;
}

export function AdminTopbar({
  fullName,
  role,
  avatarUrl,
  searchQuery,
  onSearchChange,
  onProfileClick,
  onNotificationsClick,
  hasUnreadNotifications = false,
}: AdminTopbarProps) {
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white px-6">
      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search anything (e.g. submissions, users, courses...)"
          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#0f3b66] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="ml-4 flex items-center gap-4">
        <button
          type="button"
          onClick={onNotificationsClick}
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <Bell className="h-5 w-5 stroke-[1.75]" />
          {hasUnreadNotifications && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-500" />
          )}
        </button>

        <div className="h-6 w-px bg-slate-200" />

        <button
          type="button"
          onClick={onProfileClick}
          title={role}
          className="flex items-center gap-3 rounded-lg px-2 py-1 text-left transition hover:bg-slate-50"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f3b66] to-[#3b6e9c] text-sm font-bold text-white">
              {initials || "SB"}
            </div>
          )}

          <div className="hidden leading-tight sm:block">
            <p className="text-sm font-semibold text-slate-900">
              {fullName || "SynthBit Admin"}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              Authenticated
            </p>
          </div>
        </button>
      </div>
    </header>
  );
}