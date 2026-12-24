'use client';

import { useEffect, useRef, useState } from 'react';

export interface PartnerItem {
  id: string;
  name: string;
  badge: string;
  category: string;
  description: string;
  summary?: string;
  href: string;
  image?: string;
}

export interface PartnersCmsData {
  eyebrow: string;
  heading: string;
  highlightText: string;
  subtitle: string;
  ctaLabel?: string;
  items: PartnerItem[];
}

export const DEFAULT_PARTNERS_DATA: PartnersCmsData = {
  eyebrow: 'Trusted Partnerships',
  heading: 'Built With Our',
  highlightText: 'Partners',
  subtitle:
    'Organizations and teams that rely on SynthBit for dependable systems, clear workflows, and lasting tools.',
  ctaLabel: 'Partner',
  items: [
    {
      id: 'grace',
      name: 'Grace Consultancy',
      badge: 'GC',
      category: 'Education & Migration',
      description:
        'Clearer student guidance workflows and a dependable web presence for advisors.',
      href: '/services',
      image: '/images/grace.jpg',
    },
    {
      id: 'omkara',
      name: 'Omkara Travels',
      badge: 'OT',
      category: 'Travel & Mobility',
      description:
        'Streamlined booking coordination and responsive support for smooth journeys.',
      href: '/services',
      image: '/images/omkara.jpg',
    },
    {
      id: 'bhattarai',
      name: 'Bhattarai Furniture',
      badge: 'BF',
      category: 'Home & Craftsmanship',
      description:
        'Structured product showcases and clean catalogs for custom interior pieces.',
      href: '/services',
      image: '/images/bhattarai.jpg',
    },
    {
      id: 'livo',
      name: 'Livo Furniture',
      badge: 'LF',
      category: 'Modern Living',
      description:
        'Refined visual identity and organized storefront experience for everyday shoppers.',
      href: '/services',
      image: '/images/livo.jpg',
    },
    {
      id: 'siya',
      name: 'Siya Steels',
      badge: 'SS',
      category: 'Industrial & Materials',
      description:
        'Reliable inventory visibility and clear communication across supply channels.',
      href: '/services',
      image: '/images/siya.jpg',
    },
  ],
};

interface PartnershipsProps {
  data?: Partial<PartnersCmsData> | null;
}

const PILL_MARQUEE_SECONDS = 24;
const CARD_MARQUEE_SECONDS = 28;

function resolvePartnerDescription(item: Partial<PartnerItem>): string {
  const desc = typeof item.description === 'string' ? item.description.trim() : '';
  if (desc) return desc;
  const summary = typeof item.summary === 'string' ? item.summary.trim() : '';
  return summary;
}

export default function Partnerships({ data }: PartnershipsProps) {
  const [cmsPartners, setCmsPartners] = useState<Partial<PartnersCmsData> | null>(
    null
  );

  useEffect(() => {
    if (data) return;
    let active = true;
    const controller = new AbortController();

    fetch(`/api/admin/content?key=home-page&_t=${Date.now()}`, {
      cache: 'no-store',
      signal: controller.signal,
      headers: { 'Cache-Control': 'no-cache' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        const payload = json?.data?.payload ?? json?.payload ?? json;
        const partnersPayload = payload?.partners;
        if (partnersPayload && typeof partnersPayload === 'object') {
          setCmsPartners(partnersPayload as Partial<PartnersCmsData>);
        }
      })
      .catch(() => {
        // Keep prop/default fallback
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [data]);

  const effectiveData = data ?? cmsPartners;

  const rawItems =
    effectiveData?.items && effectiveData.items.length > 0
      ? effectiveData.items
      : DEFAULT_PARTNERS_DATA.items;

  const normalizedItems: PartnerItem[] = rawItems.map((item, idx) => {
    const fallback = DEFAULT_PARTNERS_DATA.items[idx];
    const resolvedDesc =
      resolvePartnerDescription(item) || fallback?.description || '';
    return {
      id: item.id || fallback?.id || `partner-${idx}`,
      name: item.name || fallback?.name || 'Partner',
      badge: item.badge || fallback?.badge || 'PT',
      category: item.category || fallback?.category || 'Partner',
      description: resolvedDesc,
      href: item.href || fallback?.href || '/services',
      image: item.image ?? fallback?.image ?? '',
    };
  });

  const sectionData: PartnersCmsData = {
    ...DEFAULT_PARTNERS_DATA,
    ...(effectiveData ?? {}),
    eyebrow: effectiveData?.eyebrow?.trim() || DEFAULT_PARTNERS_DATA.eyebrow,
    heading: effectiveData?.heading?.trim() || DEFAULT_PARTNERS_DATA.heading,
    highlightText:
      effectiveData?.highlightText?.trim() || DEFAULT_PARTNERS_DATA.highlightText,
    subtitle:
      effectiveData?.subtitle !== undefined
        ? effectiveData.subtitle
        : DEFAULT_PARTNERS_DATA.subtitle,
    ctaLabel: effectiveData?.ctaLabel?.trim() || DEFAULT_PARTNERS_DATA.ctaLabel,
    items: normalizedItems,
  };

  const partners = sectionData.items;

  const [activeId, setActiveId] = useState<string>(partners[0]?.id ?? '');
  const [isCardPaused, setIsCardPaused] = useState<boolean>(false);
  const cardTrackRef = useRef<HTMLDivElement | null>(null);

  const activePartner =
    partners.find((item) => item.id === activeId) ?? partners[0];

  const marqueePartners = [...partners, ...partners];

  const handleSelectPartner = (id: string, pauseForInspection: boolean) => {
    setActiveId(id);
    setIsCardPaused(pauseForInspection);

    const index = partners.findIndex((item) => item.id === id);
    const track = cardTrackRef.current;
    if (index !== -1 && track) {
      const cardEl = track.children[index] as HTMLElement | undefined;
      if (cardEl) {
        const containerWidth = track.parentElement?.clientWidth ?? 0;
        const cardCenter = cardEl.offsetLeft + cardEl.offsetWidth / 2;
        const targetOffset = Math.max(0, cardCenter - containerWidth / 2);

        track.style.animation = 'none';
        track.style.transform = `translate3d(-${targetOffset}px, 0, 0)`;
      }
    }
  };

  const handleResumeCardMarquee = () => {
    setIsCardPaused(false);
    const track = cardTrackRef.current;
    if (track) {
      track.style.transform = '';
      track.style.animation = '';
    }
  };

  if (!activePartner) return null;

  return (
    <section className="sb-partners relative overflow-hidden border-y border-[#639CC5]/25 bg-white py-20 text-[#03203D]">
      <style>{`
        @keyframes sbPartnerGlowDrift {
          0%, 100% {
            transform: translate3d(-50%, -50%, 0) scale(1);
          }
          50% {
            transform: translate3d(-46%, -54%, 0) scale(1.07);
          }
        }

        @keyframes sbPartnerMarquee {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-50%, 0, 0);
          }
        }

        @keyframes sbPartnerSheen {
          0% {
            transform: translateX(-135%) skewX(-20deg);
          }
          100% {
            transform: translateX(250%) skewX(-20deg);
          }
        }

        .sb-partner-glow {
          animation: sbPartnerGlowDrift 10s ease-in-out infinite;
        }

        .sb-partner-track {
          display: flex;
          width: max-content;
          gap: 0.5rem;
          animation: sbPartnerMarquee ${PILL_MARQUEE_SECONDS}s linear infinite;
          will-change: transform;
        }

        .sb-partner-cards-track {
          display: flex;
          width: max-content;
          gap: 1.5rem;
          animation: sbPartnerMarquee ${CARD_MARQUEE_SECONDS}s linear infinite;
          will-change: transform;
        }

        .sb-partner-marquee-wrap:hover .sb-partner-track,
        .sb-partner-marquee-wrap:focus-within .sb-partner-track {
          animation-play-state: paused;
        }

        .sb-partner-cards-wrap:hover .sb-partner-cards-track,
        .sb-partner-cards-wrap:focus-within .sb-partner-cards-track,
        .sb-partner-cards-track.is-paused {
          animation-play-state: paused;
        }

        .sb-partner-cta {
          position: relative;
          overflow: hidden;
        }

        .sb-partner-cta::before {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.38),
            transparent
          );
          opacity: 0;
          pointer-events: none;
        }

        .sb-partner-cta:hover::before {
          opacity: 1;
          animation: sbPartnerSheen 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .sb-partners *,
          .sb-partners *::before,
          .sb-partners *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div className="sb-partner-glow pointer-events-none absolute top-1/2 left-1/2 h-72 w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#639CC5]/15 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
        <span className="inline-flex items-center rounded-full border border-[#639CC5]/45 bg-[#E6EFF6] px-4 py-1.5 text-[11px] font-extrabold tracking-[0.22em] text-[#03203D] uppercase shadow-2xs transition-transform duration-300 hover:-translate-y-0.5">
          {sectionData.eyebrow}
        </span>

        <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#03203D] sm:text-5xl">
          {sectionData.heading}{' '}
          <span className="bg-gradient-to-r from-[#03203D] via-[#2B638E] to-[#639CC5] bg-clip-text text-transparent">
            {sectionData.highlightText}
          </span>
        </h2>

        {sectionData.subtitle ? (
          <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-[#03203D]/75 sm:text-base">
            {sectionData.subtitle}
          </p>
        ) : null}

        <div
          className="sb-partner-marquee-wrap mx-auto mt-9 w-full max-w-4xl overflow-hidden rounded-full border border-[#639CC5]/30 bg-[#F4F8FB] p-2 shadow-[0_10px_28px_-12px_rgba(3,32,61,0.14)]"
          onMouseLeave={handleResumeCardMarquee}
        >
          <div className="sb-partner-track">
            {marqueePartners.map((partner, index) => {
              const isSelected = partner.id === activePartner.id;
              return (
                <button
                  key={`${partner.id}-pill-${index}`}
                  type="button"
                  title={partner.name}
                  onMouseEnter={() => handleSelectPartner(partner.id, true)}
                  onFocus={() => handleSelectPartner(partner.id, true)}
                  onClick={() => handleSelectPartner(partner.id, true)}
                  className={`inline-flex w-[148px] shrink-0 cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold transition-all duration-300 sm:w-[164px] sm:px-4 sm:text-sm ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#03203D] via-[#1C4973] to-[#639CC5] text-white shadow-[0_6px_18px_-4px_rgba(3,32,61,0.35)]'
                      : 'text-[#03203D]/75 hover:bg-[#E6EFF6] hover:text-[#03203D]'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-black transition-transform duration-300 ${
                      isSelected
                        ? 'scale-105 bg-white text-[#03203D]'
                        : 'bg-[#E6EFF6] text-[#03203D]'
                    }`}
                  >
                    {partner.badge}
                  </span>
                  <span className="truncate">{partner.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="sb-partner-cards-wrap mx-auto mt-7 w-full max-w-4xl overflow-hidden rounded-3xl py-2"
          onMouseLeave={handleResumeCardMarquee}
        >
          <div
            ref={cardTrackRef}
            className={`sb-partner-cards-track ${isCardPaused ? 'is-paused' : ''}`}
          >
            {marqueePartners.map((partner, index) => {
              const isSelected = partner.id === activePartner.id;
              return (
                <div
                  key={`${partner.id}-card-${index}`}
                  onMouseEnter={() => {
                    setActiveId(partner.id);
                    setIsCardPaused(true);
                  }}
                  onClick={() => handleSelectPartner(partner.id, true)}
                  className={`w-[340px] shrink-0 rounded-3xl border bg-[#F4F8FB] p-6 text-left transition-colors duration-300 sm:w-[720px] sm:p-8 ${
                    isSelected
                      ? 'border-[#2B638E] shadow-[0_22px_52px_-16px_rgba(3,32,61,0.2)]'
                      : 'border-[#639CC5]/30 shadow-[0_18px_45px_-16px_rgba(3,32,61,0.14)] hover:border-[#639CC5]/60'
                  }`}
                >
                  <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-center">
                      <div className="group/img flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#639CC5]/35 bg-white px-3 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2B638E]">
                        {partner.image ? (
                          <img
                            src={partner.image}
                            alt={`${partner.name} logo`}
                            className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover/img:scale-105"
                          />
                        ) : (
                          <span className="font-[family-name:var(--font-heading)] text-lg font-black tracking-tight text-[#03203D]">
                            {partner.name.split(' ')[0]}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center rounded-full border border-[#639CC5]/45 bg-[#E6EFF6] px-3 py-1 text-[10px] font-extrabold tracking-[0.2em] text-[#03203D] uppercase">
                          {partner.category}
                        </span>

                        <h3 className="mt-2.5 font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#03203D] sm:text-2xl">
                          {partner.name}
                        </h3>

                        {partner.description ? (
                          <p className="mt-1.5 text-sm leading-relaxed text-[#03203D]/75">
                            {partner.description}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <a
                      href={partner.href || '/services'}
                      className="sb-partner-cta inline-flex shrink-0 items-center justify-center self-start rounded-xl border border-[#639CC5]/45 bg-white px-4 py-2.5 text-xs font-extrabold text-[#03203D] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#03203D] hover:bg-[#03203D] hover:text-white sm:self-center"
                    >
                      <span>{sectionData.ctaLabel || 'Partner'}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}