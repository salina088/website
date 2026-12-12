"use client";

import { useState } from "react";
import { Quote, Sparkles } from "lucide-react";
import { trainingData } from "../../data/training";

export function TeamTestimonials() {
  const { testimonials } = trainingData;
  const [selectedId, setSelectedId] = useState<string>(
    testimonials.quotes[0].id
  );

  const activeQuote =
    testimonials.quotes.find((item) => item.id === selectedId) ??
    testimonials.quotes[0];

  const activeIndex = testimonials.quotes.findIndex(
    (item) => item.id === activeQuote.id
  );

  return (
    <section
      id="what-our-team-says"
      className="relative overflow-hidden py-16 sm:py-24"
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

      <div className="mx-auto max-w-6xl px-6">
        {/* Section Header */}
        <div className="max-w-2xl">
          <span className="inline-block rounded-full border border-[#5b6ee1]/30 bg-[#5b6ee1]/10 px-4 py-1 text-xs font-semibold tracking-wider text-[#4759c7] uppercase">
            {testimonials.badge}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#182033] sm:text-4xl">
            {testimonials.title}
          </h2>
          <p className="mt-2 text-sm text-[#52607a] sm:text-base">
            {testimonials.subtitle}
          </p>
        </div>

        {/* Left: Interactive Quote + Selector | Right: Animated Picture Stage */}
        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-5 lg:col-span-6">
            <div
              key={activeQuote.id}
              className="animate-quote-reveal rounded-3xl border border-[#5b6ee1]/25 bg-white p-7 shadow-[0_14px_36px_rgba(91,110,225,0.1)] sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-[#d97706]">
                  <Quote className="h-5 w-5" />
                </span>
                <span className="rounded-full bg-[#eef1fc] px-3.5 py-1 text-xs font-semibold text-[#4759c7]">
                  {activeQuote.track}
                </span>
              </div>

              <blockquote className="mt-6 text-base leading-relaxed font-medium text-[#182033] sm:text-lg">
                &ldquo;{activeQuote.quote}&rdquo;
              </blockquote>

              <div className="mt-6 flex items-center justify-between border-t border-[#5b6ee1]/15 pt-4">
                <div>
                  <div className="text-sm font-bold text-[#182033] sm:text-base">
                    {activeQuote.name}
                  </div>
                  <div className="text-xs font-medium text-[#52607a]">
                    {activeQuote.role}
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-[#d97706]">
                  0{activeIndex + 1} / 0{testimonials.quotes.length}
                </span>
              </div>
            </div>

            {/* Team Member Switcher Pills */}
            <div className="grid gap-2.5 sm:grid-cols-3">
              {testimonials.quotes.map((item) => {
                const isSelected = item.id === activeQuote.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`rounded-2xl border px-4 py-3 text-left transition-all duration-200 ${
                      isSelected
                        ? "-translate-y-0.5 border-[#5b6ee1] bg-white shadow-[0_10px_24px_rgba(91,110,225,0.16)] ring-2 ring-[#5b6ee1]/20"
                        : "border-[#5b6ee1]/20 bg-white/80 hover:border-[#5b6ee1]/50 hover:bg-white"
                    }`}
                  >
                    <div className="truncate text-xs font-bold text-[#182033] sm:text-sm">
                      {item.name}
                    </div>
                    <div
                      className={`mt-0.5 truncate text-[11px] font-semibold ${
                        isSelected ? "text-[#d97706]" : "text-[#5b6ee1]"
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
            {/* Soft Ambient Periwinkle & Amber Glow */}
            <div className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#5b6ee1]/20 via-[#9aa7ea]/20 to-amber-300/25 blur-2xl animate-pulse" />

            <div className="animate-slow-float relative overflow-hidden rounded-3xl border border-[#5b6ee1]/25 bg-white p-2.5 shadow-[0_18px_42px_rgba(91,110,225,0.14)]">
              <div className="relative overflow-hidden rounded-2xl">
                <img
                  key={activeQuote.id}
                  src="/images/training/clb.jpg"
                  alt="SynthBit engineering team and mentors collaborating"
                  className="animate-quote-reveal h-72 w-full object-cover transition-transform duration-700 hover:scale-105 sm:h-[26rem]"
                />

                {/* Subtle Bottom Caption Badge */}
                <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-3 rounded-xl border border-white/60 bg-white/90 px-4 py-2.5 backdrop-blur-md">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#182033]">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#f59e0b]" />
                    <span className="truncate">
                      {activeQuote.name} — {activeQuote.role}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#eef1fc] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#4759c7]">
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