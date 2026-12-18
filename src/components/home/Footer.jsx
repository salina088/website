'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MapPin, Phone, Mail } from 'lucide-react';

const navbarPages = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Training', href: '/training' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact Us', href: '/contact' },
];

const capabilityLinks = [
  { label: 'Data Analytics & Business Intelligence', href: '/services' },
  { label: 'IT Consulting & Maintenance Support', href: '/services' },
  { label: 'Graphic Design & Branding Solutions', href: '/services' },
  { label: 'Cloud Computing & DevOps', href: '/services' },
];

export default function Footer() {
  const pathname = usePathname();
  const isLightPage = pathname === '/about';

  return (
    <footer
      className={`relative overflow-hidden border-t pt-16 pb-10 transition-colors duration-300 ${
        isLightPage
          ? 'border-[#5b6ee1]/20 bg-[#f8f9ff] text-[#52607a]'
          : 'border-[#241540] bg-[#080511] text-[#b8b2c8]'
      }`}
    >
      {/* Subtle Ambient Glow */}
      <div
        className={`pointer-events-none absolute top-0 left-1/2 h-64 w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px] ${
          isLightPage ? 'bg-[#9aa7ea]/25' : 'bg-[#7e22ce]/10'
        }`}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* Top Brand + Exact Navbar Pages & Services */}
        <div
          className={`grid grid-cols-1 gap-10 border-b pb-12 md:grid-cols-12 ${
            isLightPage ? 'border-[#5b6ee1]/20' : 'border-[#241540]'
          }`}
        >
          {/* Left: SynthBit Identity */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className={`inline-flex items-center gap-2.5 font-[family-name:var(--font-heading)] text-xl font-extrabold tracking-tight ${
                isLightPage ? 'text-[#182033]' : 'text-white'
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-black text-white ${
                  isLightPage
                    ? 'bg-gradient-to-br from-[#5b6ee1] via-[#7c8ce0] to-[#f59e0b] shadow-[0_8px_20px_rgba(91,110,225,0.28)]'
                    : 'bg-gradient-to-br from-[#7e22ce] to-[#a855f7] shadow-[0_0_20px_rgba(147,51,234,0.4)]'
                }`}
              >
                S
              </span>
              <span className="flex flex-col leading-none">
                <span>
                  Synth
                  <span className={isLightPage ? 'text-[#5b6ee1]' : 'text-[#c084fc]'}>
                    Bit
                  </span>
                </span>
                <span
                  className={`mt-1 text-[9px] font-semibold tracking-[0.26em] uppercase ${
                    isLightPage ? 'text-[#52607a]' : 'text-[#94a3b8]'
                  }`}
                >
                  Group Pvt. Ltd.
                </span>
              </span>
            </Link>

            <p
              className={`mt-4 max-w-sm text-sm leading-relaxed ${
                isLightPage ? 'text-[#52607a]' : 'text-[#b8b2c8]'
              }`}
            >
              Building high-performance software, reliable cloud systems, and
              thoughtful brand visuals for growing businesses.
            </p>
          </div>

          {/* Column 1: Pages (Matches Navbar Exactly) */}
          <div className="md:col-span-3">
            <h3
              className={`font-[family-name:var(--font-heading)] text-xs font-bold tracking-[0.22em] uppercase ${
                isLightPage ? 'text-[#4759c7]' : 'text-[#c084fc]'
              }`}
            >
              Pages
            </h3>
            <ul className="mt-4 space-y-2.5">
              {navbarPages.map((page) => (
                <li key={page.label}>
                  <Link
                    href={page.href}
                    className={`text-sm transition-colors ${
                      isLightPage
                        ? 'text-[#52607a] hover:text-[#5b6ee1]'
                        : 'text-[#b8b2c8] hover:text-white'
                    }`}
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Services */}
          <div className="md:col-span-4">
            <h3
              className={`font-[family-name:var(--font-heading)] text-xs font-bold tracking-[0.22em] uppercase ${
                isLightPage ? 'text-[#4759c7]' : 'text-[#c084fc]'
              }`}
            >
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {capabilityLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`text-sm transition-colors ${
                      isLightPage
                        ? 'text-[#52607a] hover:text-[#5b6ee1]'
                        : 'text-[#b8b2c8] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Contact Details & Copyright */}
        <div
          className={`mt-8 flex flex-col justify-between gap-4 text-xs lg:flex-row lg:items-center ${
            isLightPage ? 'text-[#52607a]' : 'text-[#b8b2c8]'
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-2">
              <MapPin
                className={`h-3.5 w-3.5 ${
                  isLightPage ? 'text-[#5b6ee1]' : 'text-[#c084fc]'
                }`}
              />
              <span>Butwal-06, Amarpath Rupandehi</span>
            </span>

            <a
              href="tel:+9779857086391"
              className={`inline-flex items-center gap-2 transition-colors ${
                isLightPage ? 'hover:text-[#5b6ee1]' : 'hover:text-white'
              }`}
            >
              <Phone
                className={`h-3.5 w-3.5 ${
                  isLightPage ? 'text-[#5b6ee1]' : 'text-[#c084fc]'
                }`}
              />
              <span>+977 9857086391</span>
            </a>

            <a
              href="mailto:synthbitgroup@gmail.com"
              className={`inline-flex items-center gap-2 transition-colors ${
                isLightPage ? 'hover:text-[#5b6ee1]' : 'hover:text-white'
              }`}
            >
              <Mail
                className={`h-3.5 w-3.5 ${
                  isLightPage ? 'text-[#5b6ee1]' : 'text-[#c084fc]'
                }`}
              />
              <span>synthbitgroup@gmail.com</span>
            </a>
          </div>

          <p className={isLightPage ? 'text-[#52607a]' : 'text-[#94a3b8]'}>
            &copy; {new Date().getFullYear()} SynthBit Group Pvt. Ltd. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}