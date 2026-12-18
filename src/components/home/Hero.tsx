import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export interface HeroCmsData {
  tagline: string;
  headline: string;
  highlightText?: string;
  subheadline: string;
  primaryCta: string;
  primaryCtaHref?: string;
  secondaryCta: string;
  secondaryCtaHref?: string;
}

export const DEFAULT_HERO_DATA: HeroCmsData = {
  tagline: 'SOFTWARE • CLOUD & DEVOPS • DATA & BRANDING',
  headline: 'Custom Software',
  highlightText: 'Engineered To Scale',
  subheadline:
    'SynthBit builds dependable business applications, resilient cloud infrastructure, and clear visual identities tailored for ambitious teams.',
  primaryCta: 'Explore Our Services',
  primaryCtaHref: '/services',
  secondaryCta: 'Discover SynthBit',
  secondaryCtaHref: '/about',
};

interface HeroProps {
  data?: Partial<HeroCmsData> | null;
}

function splitHeadlineIfNeeded(headline: string, highlightText?: string) {
  if (highlightText) {
    return { main: headline, highlight: highlightText };
  }
  const marker = 'Engineered To Scale';
  const idx = headline.indexOf(marker);
  if (idx > 0) {
    return {
      main: headline.slice(0, idx).trim(),
      highlight: headline.slice(idx).trim(),
    };
  }
  return { main: headline, highlight: '' };
}

export default function Hero({ data }: HeroProps) {
  const hero = { ...DEFAULT_HERO_DATA, ...(data ?? {}) };
  const { main, highlight } = splitHeadlineIfNeeded(hero.headline, hero.highlightText);

  return (
    <section className="sb-hero relative overflow-hidden bg-gradient-to-b from-white via-[#F7FBFE] to-[#EBF3F9] pt-20 pb-28 sm:pt-28 sm:pb-36">
      <style>{`
        @keyframes sbHeroFadeUp {
          0% {
            opacity: 0;
            transform: translateY(22px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes sbHeroGlowDrift {
          0%, 100% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          50% {
            transform: translate3d(18px, -16px, 0) scale(1.06);
          }
        }

        @keyframes sbHeroUnderlineSweep {
          0% {
            transform: scaleX(0);
            opacity: 0.35;
          }
          100% {
            transform: scaleX(1);
            opacity: 1;
          }
        }

        @keyframes sbHeroBtnShine {
          0% {
            transform: translateX(-135%) skewX(-20deg);
          }
          100% {
            transform: translateX(250%) skewX(-20deg);
          }
        }

        .sb-hero-enter {
          opacity: 0;
          animation: sbHeroFadeUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .sb-hero-glow-top {
          animation: sbHeroGlowDrift 10s ease-in-out infinite;
        }

        .sb-hero-glow-bottom {
          animation: sbHeroGlowDrift 12s ease-in-out -5s infinite;
        }

        .sb-hero-underline {
          transform-origin: left center;
          animation: sbHeroUnderlineSweep 0.95s cubic-bezier(0.22, 1, 0.36, 1) 0.35s both;
        }

        .sb-hero-cta {
          position: relative;
          overflow: hidden;
        }

        .sb-hero-cta::before {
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

        .sb-hero-cta:hover::before {
          opacity: 1;
          animation: sbHeroBtnShine 0.8s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .sb-hero *,
          .sb-hero *::before,
          .sb-hero *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }

          .sb-hero-enter {
            opacity: 1;
          }
        }
      `}</style>

      {/* Lighter, Airier Stone Blue Radial Glows */}
      <div className="sb-hero-glow-top pointer-events-none absolute top-6 left-1/2 h-[440px] w-[820px] -translate-x-1/2 rounded-full bg-[#639CC5]/20 blur-[150px]" />
      <div className="sb-hero-glow-bottom pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-[#639CC5]/15 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-6 text-center">
        {/* Eyebrow Pill */}
        <div
          style={{ animationDelay: '60ms' }}
          className="sb-hero-enter animate-float-slow inline-flex items-center gap-2.5 rounded-full border border-[#639CC5]/50 bg-white px-5 py-2 text-xs font-extrabold tracking-[0.22em] text-[#03203D] uppercase shadow-[0_8px_26px_rgba(99,156,197,0.2)] sm:text-sm"
        >
          <Sparkles className="h-4 w-4 text-[#639CC5] transition-transform duration-500 hover:rotate-12" />
          <span>{hero.tagline}</span>
        </div>

        {/* Eye-Catching Display Headline */}
        <h1
          style={{ animationDelay: '160ms' }}
          className="sb-hero-enter mx-auto mt-8 max-w-5xl font-[family-name:var(--font-heading)] text-5xl leading-[1.02] font-black tracking-[-0.035em] text-[#03203D] sm:text-7xl lg:text-[5.75rem]"
        >
          {main}{' '}
          {highlight && (
            <span className="relative mt-2 inline-block bg-gradient-to-r from-[#03203D] via-[#266391] to-[#639CC5] bg-clip-text italic text-transparent">
              {highlight}
              <span
                aria-hidden="true"
                className="sb-hero-underline mx-auto mt-2 block h-1.5 w-3/4 rounded-full bg-gradient-to-r from-[#03203D]/30 via-[#639CC5] to-transparent"
              />
            </span>
          )}
        </h1>

        {/* Eye-Catching Subheadline */}
        <p
          style={{ animationDelay: '260ms' }}
          className="sb-hero-enter mx-auto mt-7 max-w-3xl text-lg leading-relaxed font-medium text-[#03203D]/75 sm:text-xl lg:text-2xl"
        >
          {hero.subheadline}
        </p>

        {/* CTA Buttons */}
        <div
          style={{ animationDelay: '360ms' }}
          className="sb-hero-enter mt-11 flex flex-wrap items-center justify-center gap-4 sm:gap-5"
        >
          <Link
            href={hero.primaryCtaHref || '/services'}
            className="sb-hero-cta group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#03203D] via-[#1C4973] to-[#639CC5] px-8 py-4 text-base font-extrabold text-white shadow-[0_12px_32px_rgba(3,32,61,0.26)] transition-all duration-300 hover:scale-[1.04] hover:brightness-110"
          >
            <span>{hero.primaryCta}</span>
            <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>

          <Link
            href={hero.secondaryCtaHref || '/about'}
            className="inline-flex items-center justify-center rounded-full border border-[#639CC5]/55 bg-white px-8 py-4 text-base font-bold text-[#03203D] shadow-[0_6px_20px_rgba(99,156,197,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#03203D] hover:bg-[#EBF3F9]"
          >
            {hero.secondaryCta}
          </Link>
        </div>
      </div>
    </section>
  );
}