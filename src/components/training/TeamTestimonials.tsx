"use client";

import { useEffect, useMemo, useState } from "react";
import { Quote, Sparkles } from "lucide-react";
import { trainingData } from "../../data/training";
import type { TestimonialsSectionContent } from "../../lib/enrollmentsContent.shared";

interface QuoteEntry {
  id: string;
  quote: string;
  name: string;
  role: string;
  track: string;
  imageUrl: string;
}

type TestimonialsSectionInput = Partial<TestimonialsSectionContent> & {
  title?: string;
  subtitle?: string;
  quotes?: Array<{
    id?: string;
    quote?: string;
    name?: string;
    author?: string;
    role?: string;
    track?: string;
    imageUrl?: string;
  }>;
};

const DEFAULT_TESTIMONIAL_IMAGE = "/images/training/clb.jpg";

function pickText(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function resolveTestimonialImageUrl(rawUrl?: string): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return DEFAULT_TESTIMONIAL_IMAGE;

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

export function TeamTestimonials({
  content,
}: {
  content?: TestimonialsSectionInput;
}) {
  const { testimonials } = trainingData;

  const badge = pickText(content?.badge, testimonials.badge);
  const heading = pickText(
    content?.heading ?? content?.title,
    testimonials.title
  );
  const subtitle = pickText(content?.subtitle, testimonials.subtitle);

  const quoteEntries = useMemo<QuoteEntry[]>(() => {
    const rawItems =
      Array.isArray(content?.items) && content.items.length > 0
        ? content.items
        : Array.isArray(content?.quotes) && content.quotes.length > 0
          ? content.quotes
          : null;

    if (rawItems) {
      return rawItems.map((item, idx) => {
        const fallback = testimonials.quotes[idx % testimonials.quotes.length];
        const record = item as {
          id?: string;
          quote?: string;
          name?: string;
          author?: string;
          role?: string;
          track?: string;
          imageUrl?: string;
        };

        return {
          id: pickText(record.id, fallback?.id || `quote-${idx}`),
          quote: pickText(record.quote, fallback?.quote || ""),
          name: pickText(
            record.author ?? record.name,
            fallback?.name || "Team Member"
          ),
          role: pickText(record.role, fallback?.role || "Engineering Team"),
          track: pickText(record.track, fallback?.track || "Training Track"),
          imageUrl: resolveTestimonialImageUrl(record.imageUrl),
        };
      });
    }

    return testimonials.quotes.map((q) => ({
      id: q.id,
      quote: q.quote,
      name: q.name,
      role: q.role,
      track: q.track,
      imageUrl: DEFAULT_TESTIMONIAL_IMAGE,
    }));
  }, [content, testimonials.quotes]);

  const [selectedId, setSelectedId] = useState<string>(
    quoteEntries[0]?.id ?? "default"
  );
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!quoteEntries.some((item) => item.id === selectedId)) {
      setSelectedId(quoteEntries[0]?.id ?? "default");
    }
  }, [quoteEntries, selectedId]);

  const activeQuote =
    quoteEntries.find((item) => item.id === selectedId) ?? quoteEntries[0];

  const activeIndex = Math.max(
    0,
    quoteEntries.findIndex((item) => item.id === activeQuote?.id)
  );

  if (!activeQuote) return null;

  const activeImageSrc = brokenIds[activeQuote.id]
    ? DEFAULT_TESTIMONIAL_IMAGE
    : activeQuote.imageUrl;

  return (
    <section
      id="what-our-team-says"
      className="relative overflow-hidden border-b border-[#c9dcf0] bg-gradient-to-b from-[#ffffff] via-[#f5f9fe] to-[#eef5fc] py-16 sm:py-24"
    >
      <style>{`
        @keyframes quoteReveal {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.99);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes slowFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        .animate-quote-reveal {
          animation: quoteReveal 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .animate-slow-float {
          animation: slowFloat 5s ease-in-out infinite;
        }
      `}</style>

      <div className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#83a9d7]/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        {/* Section Header */}
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b9d2ec] bg-white px-4 py-1.5 text-xs font-semibold tracking-wider text-[#265685] uppercase shadow-[0_4px_14px_rgba(22,70,118,0.06)]">
            <span className="text-[#164676]">✦</span>
            <span>{badge}</span>
          </span>
          <h2 className="mt-3.5 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#10243d] sm:text-4xl">
            {heading}
          </h2>
          <p className="mt-2 text-sm text-[#5f748d] sm:text-base">
            {subtitle}
          </p>
        </div>

        {/* Left: Interactive Quote + Selector | Right: Animated Picture Stage */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-5 lg:col-span-6">
            <div
              key={activeQuote.id}
              className="animate-quote-reveal rounded-3xl border border-[#c7dcf2] bg-white p-7 shadow-[0_14px_34px_rgba(22,70,118,0.08)] sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#c7dcf2] bg-[#eef5fc] text-[#164676]">
                  <Quote className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-[#c7dcf2] bg-[#f4f9fe] px-3.5 py-1 text-xs font-semibold text-[#265685]">
                  {activeQuote.track}
                </span>
              </div>

              <blockquote className="mt-6 text-base leading-relaxed font-medium text-[#10243d] sm:text-lg">
                &ldquo;{activeQuote.quote}&rdquo;
              </blockquote>

              <div className="mt-6 flex items-center justify-between border-t border-[#e3eef9] pt-4">
                <div>
                  <div className="text-sm font-bold text-[#10243d] sm:text-base">
                    {activeQuote.name}
                  </div>
                  <div className="text-xs font-medium text-[#5f748d]">
                    {activeQuote.role}
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#164676]">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(quoteEntries.length).padStart(2, "0")}
                </span>
              </div>
            </div>

            {/* Team Member Switcher Pills */}
            <div className="grid gap-2.5 sm:grid-cols-3">
              {quoteEntries.map((item) => {
                const isSelected = item.id === activeQuote.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`cursor-pointer rounded-2xl border px-4 py-3 text-left transition-all duration-200 ${
                      isSelected
                        ? "-translate-y-0.5 border-[#164676] bg-white shadow-[0_10px_24px_rgba(22,70,118,0.14)] ring-2 ring-[#83a9d7]/40"
                        : "border-[#c7dcf2] bg-white/85 hover:border-[#7da7d3] hover:bg-white"
                    }`}
                  >
                    <div className="truncate text-xs font-bold text-[#10243d] sm:text-sm">
                      {item.name}
                    </div>
                    <div
                      className={`mt-0.5 truncate text-[11px] font-semibold ${
                        isSelected ? "text-[#164676]" : "text-[#4c6b8c]"
                      }`}
                    >
                      {item.track}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Animated Picture Frame */}
          <div className="relative lg:col-span-6">
            <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#83a9d7]/25 via-[#cfe1f5]/30 to-[#3569a6]/15 blur-2xl" />

            <div className="animate-slow-float relative overflow-hidden rounded-3xl border border-[#c7dcf2] bg-white p-2.5 shadow-[0_18px_42px_rgba(22,70,118,0.12)]">
              <div className="relative overflow-hidden rounded-2xl border border-[#dce8f5]">
                <img
                  key={activeQuote.id}
                  src={activeImageSrc}
                  alt={`${activeQuote.name} — SynthBit engineering team and mentors`}
                  onError={() => {
                    if (!brokenIds[activeQuote.id]) {
                      setBrokenIds((prev) => ({
                        ...prev,
                        [activeQuote.id]: true,
                      }));
                    }
                  }}
                  className="animate-quote-reveal h-72 w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[26rem]"
                />

                <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-xl border border-[#c7dcf2]/80 bg-white/92 px-4 py-2.5 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#10243d]">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#164676]" />
                    <span className="truncate">
                      {activeQuote.name} — {activeQuote.role}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-md border border-[#c7dcf2] bg-[#eef5fc] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#164676]">
                    {activeQuote.track}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}