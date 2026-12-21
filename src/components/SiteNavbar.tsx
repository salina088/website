"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Training", href: "/training" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export default function SiteNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-20 bg-white/95 backdrop-blur border-b border-[#639CC5]/25">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/images/synthbit-logo.jpg"
            alt="SynthBit Group Pvt. Ltd."
            className="h-10 w-auto object-contain mix-blend-multiply"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-semibold transition ${
                  active
                    ? "text-[#03203D] underline decoration-[#639CC5] decoration-2 underline-offset-8"
                    : "text-[#03203D]/75 hover:text-[#03203D]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            href="/start-project"
            className="rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:from-[#0A2E54] hover:to-[#3A78A8] transition"
          >
            Start Project
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="md:hidden rounded-xl border border-[#639CC5]/35 bg-[#F4F8FB] p-2 text-[#03203D]"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-b border-[#639CC5]/25 bg-white px-4 py-4 space-y-2">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#03203D] hover:bg-[#E6EFF6]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/start-project"
            onClick={() => setOpen(false)}
            className="block rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-4 py-2.5 text-center text-sm font-bold text-white"
          >
            Start Project
          </Link>
        </div>
      )}
    </header>
  );
}