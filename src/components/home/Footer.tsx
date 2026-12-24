'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail } from 'lucide-react';
import type { WebsiteSettings } from '@/lib/settings-cms';

export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface FooterCmsData {
  logoUrl: string;
  logoAlt: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  copyrightOwner: string;
  copyrightText?: string;
  pages: FooterLinkItem[];
  services: FooterLinkItem[];
}

export const DEFAULT_FOOTER_DATA: FooterCmsData = {
  logoUrl: '/images/synthbit-logo.jpg',
  logoAlt: 'SynthBit Group Pvt. Ltd. logo',
  tagline:
    'Building high-performance software, reliable cloud systems, and thoughtful brand visuals for growing businesses.',
  address: 'Butwal-06, Amarpath Rupandehi',
  phone: '+977 9857086391',
  email: 'synthbitgroup@gmail.com',
  copyrightOwner: 'SynthBit Group Pvt. Ltd.',
  pages: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Services', href: '/services' },
    { label: 'Training', href: '/training' },
    { label: 'Careers', href: '/careers' },
    { label: 'Contact Us', href: '/contact' },
  ],
  services: [
    { label: 'Data Analytics & Business Intelligence', href: '/services' },
    { label: 'IT Consulting & Maintenance Support', href: '/services' },
    { label: 'Graphic Design & Branding Solutions', href: '/services' },
    { label: 'Cloud Computing & DevOps', href: '/services' },
  ],
};

interface FooterProps {
  data?: Partial<FooterCmsData> | null;
}

function sanitizeTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : 'tel:+9779857086391';
}

export default function Footer({ data }: FooterProps) {
  const [cmsSettings, setCmsSettings] = useState<Partial<WebsiteSettings> | null>(
    null
  );
  const [cmsFooter, setCmsFooter] = useState<Partial<FooterCmsData> | null>(
    null
  );

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    Promise.all([
      fetch('/api/admin/settings', {
        cache: 'no-store',
        signal: controller.signal,
        headers: { 'Cache-Control': 'no-cache' },
      })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      fetch('/api/admin/content?key=home-page', {
        cache: 'no-store',
        signal: controller.signal,
        headers: { 'Cache-Control': 'no-cache' },
      })
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ]).then(([settingsJson, contentJson]) => {
      if (!active) return;

      const settingsPayload = settingsJson?.payload ?? settingsJson;
      if (settingsPayload && typeof settingsPayload === 'object') {
        setCmsSettings(settingsPayload as Partial<WebsiteSettings>);
      }

      const contentPayload =
        contentJson?.data?.payload ?? contentJson?.payload ?? contentJson;
      if (contentPayload?.footer && typeof contentPayload.footer === 'object') {
        setCmsFooter(contentPayload.footer as Partial<FooterCmsData>);
      }
    });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const settingsTagline = cmsSettings?.brand?.footerDescription?.trim();
  const settingsAddress = cmsSettings?.contact?.address?.trim();
  const settingsPhone = cmsSettings?.contact?.phone?.trim();
  const settingsEmail = cmsSettings?.contact?.email?.trim();
  const settingsCompany = cmsSettings?.brand?.companyName?.trim();
  const settingsCopyright = cmsSettings?.brand?.copyrightText?.trim();

  const mergedFooterSource: Partial<FooterCmsData> = {
    ...(cmsFooter ?? {}),
    ...(data ?? {}),
  };

  const footerData: FooterCmsData = {
    ...DEFAULT_FOOTER_DATA,
    ...mergedFooterSource,
    logoUrl: mergedFooterSource.logoUrl?.trim() || DEFAULT_FOOTER_DATA.logoUrl,
    logoAlt: mergedFooterSource.logoAlt?.trim() || DEFAULT_FOOTER_DATA.logoAlt,
    tagline:
      mergedFooterSource.tagline?.trim() ||
      settingsTagline ||
      DEFAULT_FOOTER_DATA.tagline,
    address:
      mergedFooterSource.address?.trim() ||
      settingsAddress ||
      DEFAULT_FOOTER_DATA.address,
    phone:
      mergedFooterSource.phone?.trim() ||
      settingsPhone ||
      DEFAULT_FOOTER_DATA.phone,
    email:
      mergedFooterSource.email?.trim() ||
      settingsEmail ||
      DEFAULT_FOOTER_DATA.email,
    copyrightOwner:
      mergedFooterSource.copyrightOwner?.trim() ||
      settingsCompany ||
      DEFAULT_FOOTER_DATA.copyrightOwner,
    copyrightText:
      mergedFooterSource.copyrightText?.trim() || settingsCopyright,
    pages:
      mergedFooterSource.pages && mergedFooterSource.pages.length > 0
        ? mergedFooterSource.pages
        : DEFAULT_FOOTER_DATA.pages,
    services:
      mergedFooterSource.services && mergedFooterSource.services.length > 0
        ? mergedFooterSource.services
        : DEFAULT_FOOTER_DATA.services,
  };

  const phoneHref = sanitizeTelHref(footerData.phone);
  const emailHref = `mailto:${footerData.email || DEFAULT_FOOTER_DATA.email}`;
  const copyrightLine =
    footerData.copyrightText?.trim() ||
    `© ${new Date().getFullYear()} ${footerData.copyrightOwner}. All rights reserved.`;

  return (
    <footer className="relative w-full overflow-x-clip border-t border-[#639CC5]/25 bg-white pt-14 pb-10 text-[#03203D]">
      <div className="pointer-events-none absolute top-0 left-1/2 h-56 w-full max-w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#639CC5]/18 blur-[130px]" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-[#639CC5]/25 pb-12 sm:grid-cols-2 md:grid-cols-12">
          {/* Left: SynthBit Identity */}
          <div className="sm:col-span-2 md:col-span-5">
            <div className="group inline-flex items-center select-none">
              <span className="relative flex h-14 w-36 shrink-0 items-center justify-center overflow-hidden sm:h-16 sm:w-40">
                <img
                  src={footerData.logoUrl || DEFAULT_FOOTER_DATA.logoUrl}
                  alt={footerData.logoAlt || DEFAULT_FOOTER_DATA.logoAlt}
                  className="h-full w-full scale-125 object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-135"
                />
              </span>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#03203D]/75">
              {footerData.tagline}
            </p>
          </div>

          {/* Column 1: Pages */}
          <div className="md:col-span-3">
            <h3 className="font-[family-name:var(--font-heading)] text-xs font-extrabold tracking-[0.22em] text-[#03203D] uppercase">
              Pages
            </h3>
            <ul className="mt-4 space-y-2.5">
              {footerData.pages.map((page) => (
                <li key={`${page.label}-${page.href}`}>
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
              {footerData.services.map((item) => (
                <li key={`${item.label}-${item.href}`}>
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
              <span>{footerData.address}</span>
            </span>

            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 font-medium transition-colors hover:text-[#03203D]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#639CC5]" />
              <span>{footerData.phone}</span>
            </a>

            <a
              href={emailHref}
              className="inline-flex items-center gap-2 font-medium transition-colors hover:text-[#03203D]"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#639CC5]" />
              <span>{footerData.email}</span>
            </a>
          </div>

          <p className="text-[#03203D]/60">{copyrightLine}</p>
        </div>
      </div>
    </footer>
  );
}