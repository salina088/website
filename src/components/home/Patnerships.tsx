'use client';

import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface PartnerItem {
  id: string;
  name: string;
  badge: string;
  category: string;
  description: string;
  href: string;
  image?: string;
}

const partners: PartnerItem[] = [
  {
    id: 'grace',
    name: 'Grace Consultancy',
    badge: 'GC',
    category: 'Education & Migration',
    description:
      'Clearer guidance workflows and dependable web presence for students and advisors.',
    href: '/services',
    image: '/images/grace.jpg',
  },
  {
    id: 'omkara',
    name: 'Omkara Travels',
    badge: 'OT',
    category: 'Travel & Mobility',
    description:
      'Streamlined booking coordination and responsive customer touchpoints for smooth journeys.',
    href: '/services',
    image: '/images/omkara.jpg',
  },
  {
    id: 'bhattarai',
    name: 'Bhattarai Furniture',
    badge: 'BF',
    category: 'Home & Craftsmanship',
    description:
      'Structured product showcases and clean catalog presentation for custom interior pieces.',
    href: '/services',
    image: '/images/bhattarai.jpg',
  },
  {
    id: 'livo',
    name: 'Livo Furniture',
    badge: 'LF',
    category: 'Modern Living',
    description:
      'Refined visual identity and organized storefront experience built for everyday shoppers.',
    href: '/services',
    image: '/images/livo.jpg',
  },
  {
    id: 'siya',
    name: 'Siya Steels',
    badge: 'SS',
    category: 'Industrial & Materials',
    description:
      'Reliable inventory visibility and clear operational communication across supply channels.',
    href: '/services',
    image: '/images/siya.jpg',
  },
];

export default function Partnerships() {
  const [activeId, setActiveId] = useState<string>(partners[0].id);
  const activePartner =
    partners.find((item) => item.id === activeId) ?? partners[0];

  // Duplicate list for seamless continuous marquee loop
  const marqueePartners = [...partners, ...partners];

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

        @keyframes sbPartnerCardIn {
          0% {
            opacity: 0;
            transform: translateY(14px) scale(0.99);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes sbPartnerNamePop {
          0% {
            opacity: 0;
            transform: translateY(8px);
            letter-spacing: 0.01em;
          }
          100% {
            opacity: 1;
            transform: translateY(0);
            letter-spacing: normal;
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

        .sb-partner-spotlight {
          animation: sbPartnerCardIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .sb-partner-name-anim {
          display: inline-block;
          animation: sbPartnerNamePop 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .sb-partner-track {
          display: flex;
          width: max-content;
          gap: 0.5rem;
          animation: sbPartnerMarquee 24s linear infinite;
          will-change: transform;
        }

        .sb-partner-marquee-wrap:hover .sb-partner-track,
        .sb-partner-marquee-wrap:focus-within .sb-partner-track {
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

      {/* Soft Stone Blue Ambient Glow */}
      <div className="sb-partner-glow pointer-events-none absolute top-1/2 left-1/2 h-72 w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#639CC5]/15 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-5xl px-6 text-center">
        <span className="inline-flex items-center rounded-full border border-[#639CC5]/45 bg-[#E6EFF6] px-4 py-1.5 text-[11px] font-extrabold tracking-[0.22em] text-[#03203D] uppercase shadow-2xs transition-transform duration-300 hover:-translate-y-0.5">
          Trusted Partnerships
        </span>

        <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#03203D] sm:text-5xl">
          Built With Our{' '}
          <span className="bg-gradient-to-r from-[#03203D] via-[#2B638E] to-[#639CC5] bg-clip-text text-transparent">
            Partners
          </span>
        </h2>

        <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-[#03203D]/75 sm:text-base">
          Organizations and teams that rely on SynthBit for dependable systems,
          clear workflows, and lasting tools.
        </p>

        {/* Continuous Moving Pill Switcher Bar */}
        <div className="sb-partner-marquee-wrap mx-auto mt-9 w-full max-w-4xl overflow-hidden rounded-full border border-[#639CC5]/30 bg-[#F4F8FB] p-2 shadow-[0_10px_28px_-12px_rgba(3,32,61,0.14)]">
          <div className="sb-partner-track">
            {marqueePartners.map((partner, index) => {
              const isSelected = partner.id === activePartner.id;
              return (
                <button
                  key={`${partner.id}-${index}`}
                  type="button"
                  title={partner.name}
                  onMouseEnter={() => setActiveId(partner.id)}
                  onFocus={() => setActiveId(partner.id)}
                  onClick={() => setActiveId(partner.id)}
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

        {/* Active Partner Spotlight Card */}
        <div
          key={activePartner.id}
          className="sb-partner-spotlight mx-auto mt-7 w-full max-w-4xl rounded-3xl border border-[#639CC5]/30 bg-[#F4F8FB] p-6 text-left shadow-[0_18px_45px_-16px_rgba(3,32,61,0.14)] transition-shadow duration-300 hover:shadow-[0_22px_52px_-16px_rgba(3,32,61,0.2)] sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-center">
              {/* Image Slot */}
              <div className="group/img flex h-24 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#639CC5]/35 bg-white px-3 shadow-2xs transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2B638E]">
                {activePartner.image ? (
                  <img
                    src={activePartner.image}
                    alt={`${activePartner.name} logo`}
                    className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover/img:scale-105"
                  />
                ) : (
                  <span className="font-[family-name:var(--font-heading)] text-lg font-black tracking-tight text-[#03203D]">
                    {activePartner.name.split(' ')[0]}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center rounded-full border border-[#639CC5]/45 bg-[#E6EFF6] px-3 py-1 text-[10px] font-extrabold tracking-[0.2em] text-[#03203D] uppercase">
                  {activePartner.category}
                </span>

                <h3 className="mt-2.5 overflow-hidden font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#03203D] sm:text-2xl">
                  <span
                    key={`name-${activePartner.id}`}
                    className="sb-partner-name-anim max-w-full truncate"
                  >
                    {activePartner.name}
                  </span>
                </h3>

                <p className="mt-1.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-[#03203D]/75">
                  {activePartner.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              className="sb-partner-cta group/btn inline-flex shrink-0 cursor-default items-center justify-center gap-1.5 self-start rounded-xl border border-[#639CC5]/45 bg-white px-4 py-2.5 text-xs font-extrabold text-[#03203D] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#03203D] hover:bg-[#03203D] hover:text-white sm:self-center"
            >
              <span>Partner</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}