"use client";

import { useEffect, useState } from "react";
import { trainingData } from "../../data/training";
import type { LearningStudioContent } from "../../lib/enrollmentsContent.shared";

const DEFAULT_STUDIO_IMAGE = "/images/training/lecture.jpg";

function pickText(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function resolveStudioImageUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return DEFAULT_STUDIO_IMAGE;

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

export function TrainingShowcase({
  content,
}: {
  content?: Partial<LearningStudioContent>;
}) {
  const { showcase } = trainingData;

  const rawEyebrow = pickText(content?.eyebrow, showcase.kicker);
  const kicker = rawEyebrow.replace(/^[\[\s✳]+|[\]\s]+$/g, "").trim() || showcase.kicker;
  const title = pickText(content?.heading, showcase.title);
  const description = pickText(content?.description, showcase.description);

  const resolvedSrc = resolveStudioImageUrl(content?.imageUrl);
  const [imgSrc, setImgSrc] = useState(resolvedSrc);

  useEffect(() => {
    setImgSrc(resolvedSrc);
  }, [resolvedSrc]);

  const pillars =
    Array.isArray(content?.items) && content.items.length > 0
      ? content.items.map((item, idx) => {
          const fallback = showcase.pillars[idx];
          return {
            num: pickText(item.key, fallback?.num || String(idx + 1)),
            label: pickText(item.title, fallback?.label || ""),
            detail: pickText(item.description, fallback?.detail || ""),
          };
        })
      : showcase.pillars;

  return (
    <section className="relative overflow-hidden border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#ffffff] via-[#f7f8fb] to-[#eef4fc]/55 py-16 sm:py-24">
      <div className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-[#83a9d7]/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#83a9d7]/55 bg-[#ffffff] p-2.5 shadow-[0_20px_50px_rgba(16,36,61,0.09)]">
              <img
                src={imgSrc}
                alt={showcase.imageAlt}
                onError={() => {
                  if (imgSrc !== DEFAULT_STUDIO_IMAGE) {
                    setImgSrc(DEFAULT_STUDIO_IMAGE);
                  }
                }}
                className="h-72 w-full rounded-2xl border border-[#dce5f1] bg-[#eef4fc] object-cover sm:h-96"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b9d2ec] bg-white px-3.5 py-1 text-xs font-semibold tracking-wider text-[#265685] uppercase shadow-[0_4px_14px_rgba(22,70,118,0.06)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#164676]" />
                <span>{kicker}</span>
              </span>
              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[#10243d] sm:text-4xl">
                {title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#64758a] sm:text-base">
                {description}
              </p>
            </div>

            <div className="space-y-3.5">
              {pillars.map((pillar) => (
                <div
                  key={pillar.num}
                  className="group flex items-start gap-4 rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-4 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10243d] font-mono text-xs font-extrabold text-[#ffffff] transition-colors group-hover:bg-[#0d2038]">
                    {pillar.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0d2038] sm:text-base">
                      {pillar.label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#4c617a] sm:text-sm">
                      {pillar.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}