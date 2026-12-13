'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about' },
  { name: 'Services', href: '/services' },
  { name: 'Training', href: '/training' },
  { name: 'Careers', href: '/careers' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 px-4 pt-5 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-[#639CC5]/35 bg-white/90 px-6 py-3.5 shadow-[0_10px_32px_rgba(3,32,61,0.1)] backdrop-blur-xl transition-all duration-300">
        {/* Brand Lockup */}
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl border border-[#639CC5]/50 bg-[#EBF3F9] p-0.5 shadow-[0_0_18px_rgba(99,156,197,0.3)] transition-all duration-300 group-hover:scale-105 group-hover:border-[#03203D] group-hover:shadow-[0_0_24px_rgba(3,32,61,0.28)]">
            <img
              src="/images/synthbit-logo.jpg"
              alt="SynthBit logo"
              className="h-full w-full rounded-[9px] object-cover"
            />
          </span>

          <span className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-heading)] text-lg font-extrabold tracking-tight text-[#03203D]">
              Synth
              <span className="bg-gradient-to-r from-[#03203D] via-[#286491] to-[#639CC5] bg-clip-text text-transparent">
                Bit
              </span>
            </span>
            <span className="mt-1 text-[9px] font-bold tracking-[0.24em] text-[#639CC5] uppercase">
              Group Pvt. Ltd.
            </span>
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'font-bold text-[#03203D]'
                    : 'text-[#03203D]/70 hover:text-[#03203D]'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Pill CTA Button */}
        <div className="hidden md:block">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#03203D] via-[#1C4973] to-[#639CC5] px-6 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-[0_6px_22px_rgba(3,32,61,0.25)] transition-all duration-300 hover:scale-[1.03] hover:brightness-110"
          >
            Contact Us
          </Link>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-[#03203D] hover:text-[#639CC5] md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-6xl space-y-2 rounded-3xl border border-[#639CC5]/35 bg-white/95 px-6 py-4 backdrop-blur-xl md:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-[#03203D]/80 hover:text-[#03203D]"
            >
              {link.name}
            </Link>
          ))}
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="mt-2 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#03203D] to-[#639CC5] px-5 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase"
          >
            Contact Us
          </Link>
        </div>
      )}
    </header>
  );
}