"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  LayoutDashboard,
  LogOut,
  Mail,
  ShieldCheck,
} from "lucide-react";

interface AdminProfilePanelProps {
  open: boolean;
  onClose: () => void;
  fullName?: string;
  email?: string;
  role?: string;
  securityHref?: string;
  dashboardHref?: string;
  contactHref?: string;
  onSignOut?: () => Promise<void> | void;
}

export function AdminProfilePanel({
  open,
  onClose,
  fullName = "SynthBit Admin",
  email = "admin@synthbit.com",
  role = "Administrator",
  securityHref = "/admin/dashboard/security",
  dashboardHref = "/admin/dashboard",
  contactHref = "/admin/dashboard/contact",
  onSignOut,
}: AdminProfilePanelProps) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleMouseDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleMouseDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleLogout = async () => {
    onClose();
    if (onSignOut) {
      await onSignOut();
      return;
    }
    await fetch("/api/admin/auth", {
      method: "DELETE",
      credentials: "include",
    }).catch(() => null);
    router.replace("/admin");
    router.refresh();
  };

  return (
    <div
      ref={panelRef}
      role="menu"
      aria-label="Admin quick panel"
      className="absolute right-0 top-full z-50 mt-2.5 w-72 rounded-2xl border border-[#639CC5]/30 bg-white p-2 shadow-[0_20px_45px_-18px_rgba(3,32,61,0.35)]"
    >
      <div className="rounded-xl bg-[#F4F8FB] px-3.5 py-3">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-extrabold text-[#03203D]">
            {fullName}
          </p>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
            <CheckCircle2 className="h-3 w-3" />
            Authenticated
          </span>
        </div>
        <p className="mt-0.5 truncate text-xs text-slate-500">{email}</p>
        <p className="mt-1 text-[11px] font-semibold text-[#2B638E]">{role}</p>
      </div>

      <div className="mt-1.5 space-y-0.5">
        <Link
          href={securityHref}
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#03203D] transition hover:bg-[#EEF5FC]"
        >
          <ShieldCheck className="h-4 w-4 text-[#2B638E]" />
          <span>Admin Profile & Security</span>
        </Link>

        <Link
          href={dashboardHref}
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#03203D] transition hover:bg-[#EEF5FC]"
        >
          <LayoutDashboard className="h-4 w-4 text-[#2B638E]" />
          <span>Dashboard Overview</span>
        </Link>

        <Link
          href={contactHref}
          onClick={onClose}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#03203D] transition hover:bg-[#EEF5FC]"
        >
          <Mail className="h-4 w-4 text-[#2B638E]" />
          <span>Contact Messages</span>
        </Link>
      </div>

      <div className="mt-1.5 border-t border-slate-100 pt-1.5">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-extrabold text-red-600 transition hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}