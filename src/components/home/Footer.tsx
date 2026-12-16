import Link from 'next/link';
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
  return (
    <footer className="relative w-full overflow-x-clip border-t border-[#639CC5]/25 bg-white pt-14 pb-10 text-[#03203D]">
      <div className="pointer-events-none absolute top-0 left-1/2 h-56 w-full max-w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#639CC5]/18 blur-[130px]" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-[#639CC5]/25 pb-12 sm:grid-cols-2 md:grid-cols-12">
          {/* Left: SynthBit Identity */}
          <div className="sm:col-span-2 md:col-span-5">
            <Link href="/" className="group inline-flex items-center gap-3.5">
              <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#639CC5]/50 bg-[#E6EFF6] p-0.5 shadow-xs transition-all duration-300 group-hover:scale-105 group-hover:border-[#03203D]">
                <img
                  src="/images/synthbit-logo.jpg"
                  alt="SynthBit Group Pvt. Ltd. logo"
                  className="h-full w-full rounded-[14px] object-cover"
                />
              </span>

              <span className="flex flex-col leading-none">
                <span className="font-[family-name:var(--font-heading)] text-xl font-extrabold tracking-tight text-[#03203D]">
                  Synth
                  <span className="bg-gradient-to-r from-[#03203D] via-[#2B638E] to-[#639CC5] bg-clip-text text-transparent">
                    Bit
                  </span>
                </span>
                <span className="mt-1.5 text-[10px] font-bold tracking-[0.28em] text-[#639CC5] uppercase">
                  Group Pvt. Ltd.
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#03203D]/75">
              Building high-performance software, reliable cloud systems, and
              thoughtful brand visuals for growing businesses.
            </p>
          </div>

          {/* Column 1: Pages */}
          <div className="md:col-span-3">
            <h3 className="font-[family-name:var(--font-heading)] text-xs font-extrabold tracking-[0.22em] text-[#03203D] uppercase">
              Pages
            </h3>
            <ul className="mt-4 space-y-2.5">
              {navbarPages.map((page) => (
                <li key={page.label}>
                  <Link
                    href={page.href}
                    className="text-sm font-medium text-[#03203D]/75 transition-colors hover:text-[#03203D]"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Services */}
          <div className="md:col-span-4">
            <h3 className="font-[family-name:var(--font-heading)] text-xs font-extrabold tracking-[0.22em] text-[#03203D] uppercase">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {capabilityLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm font-medium text-[#03203D]/75 transition-colors hover:text-[#03203D]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Contact Details & Copyright */}
        <div className="mt-8 flex flex-col justify-between gap-4 text-xs text-[#03203D]/75 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-2 font-medium">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#639CC5]" />
              <span>Butwal-06, Amarpath Rupandehi</span>
            </span>

            <a
              href="tel:+9779857086391"
              className="inline-flex items-center gap-2 font-medium transition-colors hover:text-[#03203D]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#639CC5]" />
              <span>+977 9857086391</span>
            </a>

            <a
              href="mailto:synthbitgroup@gmail.com"
              className="inline-flex items-center gap-2 font-medium transition-colors hover:text-[#03203D]"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#639CC5]" />
              <span>synthbitgroup@gmail.com</span>
            </a>
          </div>

          <p className="text-[#03203D]/60">
            &copy; {new Date().getFullYear()} SynthBit Group Pvt. Ltd. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}