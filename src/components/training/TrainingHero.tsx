"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { trainingData } from "../../data/training";
import type { EnrollmentsHeroContent } from "../../lib/enrollmentsContent.shared";

const HERO_IMAGE = {
  src: "/images/training/training.jpg",
  alt: "Training Hero",
};

function resolveHeroImageUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return HERO_IMAGE.src;

  const normalized = trimmed.replace(/\\/g, "/");

  if (normalized.includes("/images/training/")) {
    return normalized.slice(normalized.indexOf("/images/training/"));
  }

  if (
    normalized.startsWith("/") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("http://")
  ) {
    return normalized;
  }

  return `/${normalized.replace(/^\/+/, "")}`;
}

export function TrainingHero({
  content,
}: {
  content?: Partial<EnrollmentsHeroContent>;
}) {
  const { hero } = trainingData;

  const badge = content?.badge?.trim() || hero.badge;
  const titlePrefix = content?.headlinePrefix?.trim() || hero.titlePrefix;
  const titleHighlight =
    content?.headlineHighlight?.trim() || hero.titleHighlight;
  const titleSuffix = content?.headlineSuffix?.trim() || hero.titleSuffix;
  const description = content?.description?.trim() || hero.description;
  const primaryLabel =
    content?.primaryCtaLabel?.trim() || hero.primaryCta.label;
  const primaryHref = content?.primaryCtaHref?.trim() || hero.primaryCta.href;
  const secondaryLabel =
    content?.secondaryCtaLabel?.trim() || hero.secondaryCta.label;
  const secondaryHref =
    content?.secondaryCtaHref?.trim() || hero.secondaryCta.href;

  const resolvedSrc = resolveHeroImageUrl(content?.imageUrl);
  const [imgSrc, setImgSrc] = useState(resolvedSrc);

  useEffect(() => {
    setImgSrc(resolvedSrc);
  }, [resolvedSrc]);

  return (
    <section className="relative overflow-hidden border-b border-[#a9c4e3]/45 bg-gradient-to-b from-[#eef4fc] via-[#f7f8fb] to-[#ffffff] pt-12 pb-16 sm:pt-16 sm:pb-20">
      {/* Subtle Ice-Blue & Royal Blue Ambient Wash */}
      <div className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#83a9d7]/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-10 h-72 w-72 rounded-full bg-[#4778ae]/10 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Hero Copy & Actions */}
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#83a9d7]/55 bg-[#ffffff] px-4 py-1.5 text-xs font-semibold tracking-wider text-[#3569a6] uppercase shadow-[0_4px_14px_rgba(16,36,61,0.05)]">
              <GraduationCap className="h-3.5 w-3.5 text-[#4778ae]" />
              {badge}
            </span>

            <h1 className="font-[family-name:var(--font-heading)] text-4xl font-extrabold tracking-tight text-[#10243d] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              {titlePrefix}{" "}
              <span className="font-serif italic font-semibold text-[#3569a6]">
                {titleHighlight}
              </span>{" "}
              <span className="text-[#0d2038]">{titleSuffix}</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#64758a] sm:text-lg">
              {description}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={primaryHref}
                className="group inline-flex items-center gap-2 rounded-xl bg-[#10243d] px-6 py-3 text-sm font-semibold text-[#ffffff] shadow-[0_10px_24px_rgba(16,36,61,0.18)] transition-all hover:-translate-y-0.5 hover:bg-[#0d2038]"
              >
                <span>{primaryLabel}</span>
                <ArrowRight className="h-4 w-4 text-[#a9c4e3] transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href={secondaryHref}
                className="inline-flex items-center gap-2 rounded-xl border border-[#83a9d7]/60 bg-[#ffffff] px-5 py-3 text-sm font-semibold text-[#10243d] shadow-[0_2px_8px_rgba(16,36,61,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#3569a6] hover:bg-[#eef4fc]"
              >
                <span>{secondaryLabel}</span>
              </Link>
            </div>
          </div>

          {/* Right Column: Clean Hero Picture Only */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#83a9d7]/55 bg-[#ffffff] p-2.5 shadow-[0_20px_50px_rgba(16,36,61,0.09)]">
              <img
                src={imgSrc}
                alt={content?.headlineHighlight ? `${titleHighlight} — ${HERO_IMAGE.alt}` : HERO_IMAGE.alt}
                onError={() => {
                  if (imgSrc !== HERO_IMAGE.src) {
                    setImgSrc(HERO_IMAGE.src);
                  }
                }}
                className="aspect-[4/3] w-full rounded-2xl border border-[#dce5f1] object-cover sm:aspect-[16/11]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}