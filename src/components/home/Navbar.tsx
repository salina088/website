'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about' },
  { name: 'Services', href: '/services' },
  { name: 'Training', href: '/training' },
  { name: 'Careers', href: '/careers' },
  { name: 'Contact Us', href: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-[#5b6ee1]/15 bg-white/95 shadow-[0_6px_24px_rgba(91,110,225,0.07)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        {/* SynthBit Logo */}
        <Link href="/" className="group flex items-center gap-2.5">
          <img
            src="/images/synthbit-logo.jpg"
            alt="SynthBit Logo"
            className="h-8 w-8 object-contain transition-transform group-hover:scale-105"
          />
          <span className="font-[family-name:var(--font-heading)] text-lg font-extrabold tracking-wider text-[#182033]">
            SYNTHBIT
            <span className="ml-1 font-mono text-xs font-bold text-[#d97706]">
              / TECH
            </span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.name}
                href={link.href}
                className={`relative py-1 text-sm transition-colors ${
                  isActive
                    ? 'font-bold text-[#5b6ee1]'
                    : 'font-medium text-[#52607a] hover:text-[#182033]'
                }`}
              >
                {link.name}
                {isActive && (
                  <span className="absolute right-0 -bottom-1 left-0 h-0.5 rounded-full bg-[#f59e0b]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* CTA Button */}
        <div className="hidden md:block">
          <Link
            href="/start-project"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#5b6ee1] to-[#7c8ce0] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(91,110,225,0.25)] transition-all hover:-translate-y-0.5 hover:from-[#4f62d6] hover:to-[#6d7ed8]"
          >
            <span>Start Project</span>
            <ArrowRight className="h-4 w-4 text-amber-200" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#5b6ee1]/20 bg-white text-[#182033] transition hover:border-[#5b6ee1]/45 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="space-y-2 border-t border-[#5b6ee1]/15 bg-white px-6 py-4 md:hidden">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-xl px-3.5 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-[#eef1fc] font-semibold text-[#5b6ee1]'
                    : 'font-medium text-[#52607a] hover:bg-[#f8f9ff] hover:text-[#182033]'
                }`}
              >
                {link.name}
              </Link>
            );
          })}

          <Link
            href="/start-project"
            onClick={() => setMobileOpen(false)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5b6ee1] to-[#7c8ce0] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(91,110,225,0.25)]"
          >
            <span>Start Project</span>
            <ArrowRight className="h-4 w-4 text-amber-200" />
          </Link>
        </div>
      )}
    </header>
  );
}