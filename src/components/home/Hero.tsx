import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export interface HeroContent {
  tagline: string;
  headline: string;
  highlightText?: string;
  gradientHighlight?: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCta?: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCta?: string;
  secondaryCtaHref: string;
}

export type HeroCmsData = HeroContent;

const DEFAULT_HERO: HeroContent = {
  tagline: "SOFTWARE ENGINEERING • CLOUD & DEVOPS • DATA & BRANDING",
  headline: "Custom Software",
  gradientHighlight: "Engineered To Scale",
  subheadline:
    "SynthBit builds dependable business applications, resilient cloud infrastructure, and clear visual identities tailored for ambitious teams.",
  primaryCtaLabel: "Explore Our Services",
  primaryCtaHref: "/services",
  secondaryCtaLabel: "Inside SynthBit",
  secondaryCtaHref: "/about",
};

interface HeroProps {
  data?: Partial<HeroContent> | null;
}

function resolveHeadlineParts(raw: Partial<HeroContent>) {
  const explicitHighlight = (
    raw.gradientHighlight ??
    raw.highlightText ??
    ""
  ).trim();

  const rawHeadline = (raw.headline ?? DEFAULT_HERO.headline).trim();

  if (explicitHighlight) {
    const main = rawHeadline
      .toLowerCase()
      .endsWith(explicitHighlight.toLowerCase())
      ? rawHeadline
          .slice(0, rawHeadline.length - explicitHighlight.length)
          .trim()
      : rawHeadline;
    return {
      main: main || rawHeadline,
      highlight: explicitHighlight,
    };
  }

  const markers = ["Engineered To Scale", "Built For Velocity"];
  for (const marker of markers) {
    const idx = rawHeadline.toLowerCase().indexOf(marker.toLowerCase());
    if (idx > 0) {
      return {
        main: rawHeadline.slice(0, idx).trim(),
        highlight: rawHeadline.slice(idx).trim(),
      };
    }
  }

  return {
    main: rawHeadline,
    highlight: "",
  };
}

export default function Hero({ data }: HeroProps) {
  const merged: Partial<HeroContent> = {
    ...DEFAULT_HERO,
    ...(data ?? {}),
  };

  const tagline = (merged.tagline ?? DEFAULT_HERO.tagline).trim();
  const subheadline = (merged.subheadline ?? DEFAULT_HERO.subheadline).trim();
  const primaryCtaLabel = (
    merged.primaryCtaLabel ??
    merged.primaryCta ??
    DEFAULT_HERO.primaryCtaLabel
  ).trim();
  const secondaryCtaLabel = (
    merged.secondaryCtaLabel ??
    merged.secondaryCta ??
    DEFAULT_HERO.secondaryCtaLabel
  ).trim();
  const primaryCtaHref = merged.primaryCtaHref || DEFAULT_HERO.primaryCtaHref;
  const secondaryCtaHref =
    merged.secondaryCtaHref || DEFAULT_HERO.secondaryCtaHref;

  const { main, highlight } = resolveHeadlineParts(merged);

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

        @keyframes sbHeroLineSweep {
          0% {
            transform: scaleX(0);
            opacity: 0.25;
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

        .sb-hero-line {
          transform-origin: center;
          animation: sbHeroLineSweep 1s cubic-bezier(0.22, 1, 0.36, 1) 0.35s both;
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
          style={{ animationDelay: "60ms" }}
          className="sb-hero-enter animate-float-slow inline-flex items-center gap-2.5 rounded-full border border-[#639CC5]/50 bg-white px-5 py-2 text-xs font-extrabold tracking-[0.22em] text-[#03203D] uppercase shadow-[0_8px_26px_rgba(99,156,197,0.2)] sm:text-sm"
        >
          <Sparkles className="h-4 w-4 text-[#639CC5] transition-transform duration-500 hover:rotate-12" />
          <span>{tagline}</span>
        </div>

        {/* Display Headline */}
        <h1
          style={{ animationDelay: "160ms" }}
          className="sb-hero-enter mx-auto mt-8 max-w-5xl font-[family-name:var(--font-heading)] text-5xl leading-[1.02] font-black tracking-[-0.035em] text-[#03203D] sm:text-7xl lg:text-[5.75rem]"
        >
          <span className="block">{main}</span>
          {highlight && (
            <span className="relative mt-2 inline-block bg-gradient-to-r from-[#03203D] via-[#266391] to-[#639CC5] bg-clip-text italic text-transparent">
              {highlight}
              <span
                aria-hidden="true"
                className="sb-hero-line mt-3 flex items-center justify-center gap-2"
              >
                <span className="h-[2px] w-full max-w-[360px] rounded-full bg-gradient-to-r from-transparent via-[#2B638E] to-[#639CC5]" />
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#639CC5]" />
              </span>
            </span>
          )}
        </h1>

        {/* Subheadline */}
        <p
          style={{ animationDelay: "260ms" }}
          className="sb-hero-enter mx-auto mt-7 max-w-3xl text-lg leading-relaxed font-medium text-[#03203D]/75 sm:text-xl lg:text-2xl"
        >
          {subheadline}
        </p>

        {/* CTA Buttons */}
        <div
          style={{ animationDelay: "360ms" }}
          className="sb-hero-enter mt-11 flex flex-wrap items-center justify-center gap-4 sm:gap-5"
        >
          <Link
            href={primaryCtaHref}
            className="sb-hero-cta group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#03203D] via-[#1C4973] to-[#639CC5] px-8 py-4 text-base font-extrabold text-white shadow-[0_12px_32px_rgba(3,32,61,0.26)] transition-all duration-300 hover:scale-[1.04] hover:brightness-110"
          >
            <span>{primaryCtaLabel}</span>
            <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>

          <Link
            href={secondaryCtaHref}
            className="inline-flex items-center justify-center rounded-full border border-[#639CC5]/55 bg-white px-8 py-4 text-base font-bold text-[#03203D] shadow-[0_6px_20px_rgba(99,156,197,0.14)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#03203D] hover:bg-[#EBF3F9]"
          >
            {secondaryCtaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}