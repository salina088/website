'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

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
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sb-nav fixed top-0 right-0 left-0 z-50 w-full px-3 pt-3 sm:px-6 sm:pt-4">
      <style>{`
        .sb-nav {
          font-family: var(--font-nav), 'Manrope', sans-serif;
        }

        .sb-nav-brand {
          font-family: var(--font-nav), 'Manrope', sans-serif;
          letter-spacing: -0.055em;
        }

        @keyframes sbNavShimmer {
          0% {
            transform: translateX(-135%) skewX(-20deg);
          }
          100% {
            transform: translateX(250%) skewX(-20deg);
          }
        }

        .sb-nav-cta {
          position: relative;
          overflow: hidden;
        }

        .sb-nav-cta::before {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.28),
            transparent
          );
          opacity: 0;
          pointer-events: none;
        }

        .sb-nav-cta:hover::before {
          opacity: 1;
          animation: sbNavShimmer 0.8s cubic-bezier(.22, 1, .36, 1) forwards;
        }
      `}</style>

      <div
        className={`mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 rounded-full border px-4 sm:px-6 transition-colors transition-shadow duration-300 ${
          scrolled
            ? 'border-[#83a9d7]/60 bg-white/95 shadow-[0_16px_38px_-12px_rgba(16,36,61,0.18)] backdrop-blur-xl'
            : 'border-[#a9c4e3]/55 bg-gradient-to-r from-white/92 via-[#f7faff]/92 to-[#eef5fc]/92 shadow-[0_10px_30px_-14px_rgba(16,36,61,0.14)] backdrop-blur-xl'
        }`}
      >
        {/* Brand Lockup */}
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <span className="relative flex h-10 w-20 sm:w-24 items-center justify-center overflow-hidden rounded-2xl border border-[#a9c4e3]/75 bg-white px-2 shadow-[0_6px_18px_-8px_rgba(16,36,61,0.18)] transition-all duration-300 group-hover:border-[#3569a6]">
            <img
              src="/images/synthbit-logo.jpg"
              alt="SynthBit Group Pvt. Ltd. logo"
              className="h-full w-full scale-125 object-contain transition-transform duration-300 group-hover:scale-135"
            />
          </span>

          <span className="flex flex-col leading-none">
            <span className="sb-nav-brand flex items-baseline text-[1.05rem] sm:text-[1.15rem] font-extrabold text-[#10243d]">
              <span>Synth</span>
              <span className="bg-gradient-to-r from-[#10243d] via-[#3569a6] to-[#4778ae] bg-clip-text text-transparent">
                Bit
              </span>
            </span>
            <span className="mt-1 text-[8px] sm:text-[9px] font-extrabold tracking-[0.24em] text-[#537ca9] uppercase">
              Group Pvt. Ltd.
            </span>
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden items-center gap-4 lg:gap-7 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`group/link relative py-1.5 text-xs lg:text-sm whitespace-nowrap transition-colors duration-200 ${
                  isActive
                    ? 'font-bold text-[#10243d]'
                    : 'font-semibold text-[#4c617a] hover:text-[#10243d]'
                }`}
              >
                <span>{link.name}</span>
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 h-[2px] rounded-full bg-gradient-to-r from-[#10243d] to-[#3569a6] transition-all duration-300 ${
                    isActive ? 'w-full' : 'w-0 group-hover/link:w-full'
                  }`}
                />
              </Link>
            );
          })}
        </nav>
{/* Desktop Pill CTA Button */}
<div className="hidden shrink-0 md:block">
  <Link
    href="/start-project"
    className="sb-nav-cta group/cta relative z-10 pointer-events-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#10243d] px-4 lg:px-6 py-2.5 text-xs font-extrabold tracking-[0.14em] text-white uppercase whitespace-nowrap shadow-[0_10px_24px_-10px_rgba(16,36,61,0.45)] transition-colors duration-300 hover:bg-[#1b395e]"
  >
    <span>Start Project</span>
    <span className="transition-transform duration-300 group-hover/cta:translate-x-0.5">
      →
    </span>
  </Link>
</div>
        

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#a9c4e3]/60 bg-[#eef4fc]/70 text-[#10243d] transition-colors hover:border-[#3569a6] hover:bg-[#e3effc] md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="mx-auto mt-2.5 w-full max-w-7xl space-y-1.5 rounded-3xl border border-[#83a9d7]/55 bg-white/95 px-5 py-4 shadow-[0_18px_38px_-14px_rgba(16,36,61,0.18)] backdrop-blur-xl md:hidden">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-xl px-3 py-2 text-sm transition-colors ${
                  isActive
                    ? 'bg-[#eef4fc] font-bold text-[#10243d]'
                    : 'font-semibold text-[#4c617a] hover:bg-[#f7f8fb] hover:text-[#10243d]'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
          <Link
            href="/contact"
            onClick={() => setMobileOpen(false)}
            className="sb-nav-cta mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#10243d] px-5 py-3 text-xs font-extrabold tracking-[0.14em] text-white uppercase shadow-[0_10px_22px_-10px_rgba(16,36,61,0.45)]"
          >
            <span>Start Project</span>
            <span>→</span>
          </Link>
        </div>
      )}
    </header>
  );
}