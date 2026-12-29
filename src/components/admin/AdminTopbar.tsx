"use client";

import { Bell, Search, ChevronDown } from "lucide-react";

interface AdminTopbarProps {
  fullName: string;
  role: string;
  avatarUrl: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
}

export function AdminTopbar({
  fullName,
  role,
  avatarUrl,
  searchQuery,
  onSearchChange,
}: AdminTopbarProps) {
  const initials = fullName
    .split(" ")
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
          aria-label="Notifications"
          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100"
        >
          <Bell className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={fullName}
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f3b66] text-xs font-semibold text-white">
              {initials || "SA"}
            </div>
          )}
          <div className="hidden text-left leading-tight sm:block">
            <p className="text-sm font-semibold text-slate-900">{fullName}</p>
            <p className="text-xs text-slate-500">{role}</p>
          </div>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </div>
      </div>
    </header>
  );
}