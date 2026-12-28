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

const DEFAULT_SOCIAL_LINKS = {
  instagram:
    'https://www.instagram.com/synthbit?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw%3D%3D',
  facebook: 'https://www.facebook.com/synthbittechnologies/',
  tiktok: 'https://www.tiktok.com/@synthbit.group',
};

const SOCIAL_LOGO_IMAGES = {
  instagram: '/images/insta.jpg',
  facebook: '/images/fb.jpg',
  tiktok: '/images/tiktok.jpg',
} as const;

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

function sanitizeExternalUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      ? parsed.toString()
      : '';
  } catch {
    return '';
  }
}

function sanitizeFooterItems(items: unknown): FooterLinkItem[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const label = typeof obj.label === 'string' ? obj.label.trim() : '';
      const href = typeof obj.href === 'string' ? obj.href.trim() : '';
      if (!label || !href) return null;
      if (/^new\s*page$/i.test(label)) return null;
      return { label, href };
    })
    .filter((item): item is FooterLinkItem => Boolean(item));
}

function SocialBadgeImage({
  name,
  src,
  fallbackText,
}: {
  name: string;
  src: string;
  fallbackText: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <span className="text-xs font-black tracking-tight text-[#03203D]">
        {fallbackText}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} logo`}
      onError={() => setImgFailed(true)}
      className="h-full w-full object-cover"
    />
  );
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

  const cleanPages = sanitizeFooterItems(mergedFooterSource.pages);
  const cleanServices = sanitizeFooterItems(mergedFooterSource.services);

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
    pages: cleanPages.length > 0 ? cleanPages : DEFAULT_FOOTER_DATA.pages,
    services:
      cleanServices.length > 0 ? cleanServices : DEFAULT_FOOTER_DATA.services,
  };

  const rawSocials =
    cmsSettings?.socials ??
    (cmsSettings as { payload?: { socials?: WebsiteSettings['socials'] } } | null)
      ?.payload?.socials;

  const socialLinks = [
    {
      name: 'Instagram',
      href:
        sanitizeExternalUrl(rawSocials?.instagram) ||
        DEFAULT_SOCIAL_LINKS.instagram,
      src: SOCIAL_LOGO_IMAGES.instagram,
      fallbackText: 'IG',
    },
    {
      name: 'Facebook',
      href:
        sanitizeExternalUrl(rawSocials?.facebook) ||
        DEFAULT_SOCIAL_LINKS.facebook,
      src: SOCIAL_LOGO_IMAGES.facebook,
      fallbackText: 'FB',
    },
    {
      name: 'TikTok',
      href:
        sanitizeExternalUrl(rawSocials?.tiktok) || DEFAULT_SOCIAL_LINKS.tiktok,
      src: SOCIAL_LOGO_IMAGES.tiktok,
      fallbackText: 'TT',
    },
  ];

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

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {socialLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.name}
                  title={item.name}
                  className="group inline-flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#639CC5]/40 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#03203D]"
                >
                  <SocialBadgeImage
                    name={item.name}
                    src={item.src}
                    fallbackText={item.fallbackText}
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Column 1: Pages */}
          <div className="md:col-span-3">
            <h3 className="inline-block border-b-2 border-[#639CC5] pb-1.5 font-[family-name:var(--font-heading)] text-base font-black tracking-[0.14em] text-[#03203D] uppercase">
              Pages
            </h3>
            <ul className="mt-4 space-y-2.5">
              {footerData.pages.map((page) => (
                <li key={`${page.label}-${page.href}`}>
                  <Link
                    href={page.href}
                    className="inline-flex items-center text-[15px] font-semibold text-[#03203D]/90 transition-all hover:translate-x-0.5 hover:text-[#639CC5]"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Services */}
          <div className="md:col-span-4">
            <h3 className="inline-block border-b-2 border-[#639CC5] pb-1.5 font-[family-name:var(--font-heading)] text-base font-black tracking-[0.14em] text-[#03203D] uppercase">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {footerData.services.map((item) => (
                <li key={`${item.label}-${item.href}`}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center text-[15px] font-semibold text-[#03203D]/90 transition-all hover:translate-x-0.5 hover:text-[#639CC5]"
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