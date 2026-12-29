
"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { AdminProfilePanel } from "./AdminProfilePanel";

interface AdminHeaderProfileButtonProps {
  initials?: string;
  label?: string;
  email?: string;
  role?: string;
  avatarUrl?: string;
  securityHref?: string;
  className?: string;
}

export function AdminHeaderProfileButton({
  initials = "SB",
  label = "SynthBit Admin",
  email = "admin@synthbit.com",
  role = "Administrator",
  avatarUrl = "",
  securityHref = "/admin/dashboard/security",
  className = "",
}: AdminHeaderProfileButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Toggle admin menu"
        className="flex cursor-pointer items-center gap-3 rounded-r-lg border-l border-[#639CC5]/25 pl-3.5 text-left transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#639CC5]"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={label}
            className="h-9 w-9 rounded-full object-cover shadow-sm"
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#03203D] to-[#639CC5] text-xs font-extrabold text-white shadow-sm">
            {initials}
          </div>
        )}

        <div className="hidden leading-tight sm:block">
          <div className="text-xs font-extrabold text-[#03203D]">{label}</div>
          <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700">
            <CheckCircle2 className="h-3 w-3" /> Authenticated
          </div>
        </div>

        <ChevronDown
          className={`hidden h-3.5 w-3.5 text-slate-400 transition-transform sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AdminProfilePanel
        open={open}
        onClose={() => setOpen(false)}
        fullName={label}
        email={email}
        role={role}
        securityHref={securityHref}
      />
    </div>
  );
}