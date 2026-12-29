"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, GraduationCap, Quote, Sparkles } from "lucide-react";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  normalizeStudioImageUrl,
} from "../../../../lib/enrollmentsContent.shared";
import type { EnrollmentsPageContent, StudioTab } from "./studio.types";

type ProgramsSectionWithHeading = EnrollmentsPageContent["programsSection"] & {
  headingPrefix?: string;
  headingHighlight?: string;
  headingSuffix?: string;
};

type TestimonialsWithMeta = EnrollmentsPageContent["testimonialsSection"] & {
  heading?: string;
  subtitle?: string;
};

export function StudioSnapshot({
  content,
}: {
  content: EnrollmentsPageContent;
}) {
  return (
    <div className="space-y-6 rounded-2xl border border-[#dce6f2] bg-gradient-to-b from-[#eef5fc] to-white p-4 sm:p-6">
      <div className="grid gap-6 rounded-2xl border border-[#dce6f2] bg-white p-5 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1 text-[11px] font-bold tracking-wider text-[#3569a6] uppercase">
            <GraduationCap className="h-3.5 w-3.5" />
            {content.hero.badge}
          </span>
          <h3 className="mt-3 text-2xl font-extrabold text-[#10243d] sm:text-3xl">
            {content.hero.headlinePrefix}{" "}
            <span className="font-[Georgia,serif] italic text-[#2b638e]">
              {content.hero.headlineHighlight}
            </span>{" "}
            {content.hero.headlineSuffix}
          </h3>
          <p className="mt-2 text-sm text-[#4a657d]">
            {content.hero.description}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10243d] px-4 py-2 text-xs font-semibold text-white">
              {content.hero.primaryCtaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="rounded-full border border-[#c6d8ec] px-4 py-2 text-xs font-semibold text-[#10243d]">
              {content.hero.secondaryCtaLabel}
            </span>
          </div>
        </div>
        <div className="md:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={normalizeStudioImageUrl(
              content.hero.imageUrl,
              DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl
            )}
            alt="Training hero preview"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl;
            }}
            className="h-48 w-full rounded-xl border border-[#dce6f2] object-cover"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {content.programsSection.programs.map((prog) => (
          <div
            key={prog.id}
            className="overflow-hidden rounded-2xl border border-[#dce6f2] bg-white"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={normalizeStudioImageUrl(
                prog.imageUrl,
                DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs[0].imageUrl
              )}
              alt={prog.title}
              onError={(e) => {
                e.currentTarget.src =
                  DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs[0].imageUrl;
              }}
              className="h-36 w-full object-cover"
            />
            <div className="p-4">
              <div className="text-[11px] font-semibold text-[#3569a6] uppercase">
                {prog.level} • {prog.duration}
              </div>
              <div className="mt-1 text-base font-bold text-[#10243d]">
                {prog.title}
              </div>
              <p className="mt-1 text-xs text-[#64758a]">{prog.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TestimonialsSidePreview({
  section,
  resetSignal = 0,
}: {
  section: TestimonialsWithMeta;
  resetSignal?: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const items = section.items ?? [];

  useEffect(() => {
    setActiveIndex(0);
  }, [items.length, resetSignal]);

  const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));
  const current = items[safeIndex];

  const counterLabel =
    items.length > 0
      ? `${String(safeIndex + 1).padStart(2, "0")} / ${String(
          items.length
        ).padStart(2, "0")}`
      : "00 / 00";

  const photoSrc = normalizeStudioImageUrl(
    current?.imageUrl,
    DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl
  );

  return (
    <div className="space-y-4 rounded-2xl border border-[#c7dcf2] bg-gradient-to-b from-[#ffffff] via-[#f5f9fe] to-[#eef5fc] p-4 shadow-xs sm:p-5">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b9d2ec] bg-white px-3 py-1 text-[10px] font-semibold tracking-wider text-[#265685] uppercase">
          <span>✦</span>
          <span>{section.badge || "PEOPLE & CULTURE"}</span>
        </span>
        <h4 className="font-[Georgia,serif] text-2xl leading-tight font-bold text-[#10243d]">
          {section.heading || "What Our Team Says"}
        </h4>
        <p className="text-xs leading-relaxed text-[#5f748d]">
          {section.subtitle ||
            "Perspectives from builders and mentors on learning, shipping, and growing together"}
        </p>
      </div>

      {current ? (
        <>
          <div className="rounded-2xl border border-[#c7dcf2] bg-white p-5 shadow-[0_10px_28px_rgba(22,70,118,0.06)]">
            <div className="flex items-center justify-between gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#c7dcf2] bg-[#eef5fc] text-[#164676]">
                <Quote className="h-4 w-4" />
              </span>
              <span className="rounded-full border border-[#c7dcf2] bg-[#f4f9fe] px-3 py-1 text-[11px] font-semibold text-[#265685]">
                {current.track || "Web & UI Track"}
              </span>
            </div>

            <blockquote className="mt-4 text-sm leading-relaxed font-medium text-[#10243d]">
              &ldquo;{current.quote}&rdquo;
            </blockquote>

            <div className="mt-5 flex items-end justify-between border-t border-[#e3eef9] pt-3">
              <div>
                <p className="text-sm font-bold text-[#10243d]">
                  {current.author}
                </p>
                <p className="text-xs text-[#5f748d]">{current.role}</p>
              </div>
              <span className="font-mono text-xs font-bold text-[#164676]">
                {counterLabel}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {items.map((item, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <button
                  key={item.id || `preview-pill-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`cursor-pointer rounded-xl border px-3.5 py-2 text-left transition ${
                    isSelected
                      ? "border-[#164676] bg-white shadow-xs ring-2 ring-[#83a9d7]/35"
                      : "border-[#c7dcf2] bg-white/85 hover:bg-white"
                  }`}
                >
                  <p className="text-xs font-bold text-[#10243d]">
                    {item.author}
                  </p>
                  <p className="text-[10px] font-semibold text-[#4c6b8c]">
                    {item.track}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_14px_32px_rgba(16,36,61,0.1)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt={`${current.author} — ${current.role}`}
              onError={(e) => {
                e.currentTarget.src =
                  DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl;
              }}
              className="h-52 w-full object-cover"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8eff7] bg-white px-4 py-2.5 text-xs">
              <div className="flex min-w-0 items-center gap-2 text-[#10243d]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#164676]" />
                <span className="truncate font-semibold">{current.author}</span>
                <span className="text-[#8fa1b5]">—</span>
                <span className="truncate text-[#5f748d]">{current.role}</span>
              </div>
              <span className="shrink-0 rounded-md border border-[#c7dcf2] bg-[#eef5fc] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#164676]">
                {current.track || "Web & UI Track"}
              </span>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#c7dcf2] bg-white p-6 text-center text-xs text-[#64758a]">
          No quotes yet. Click <strong>+ Add Quote</strong> to add one.
        </div>
      )}
    </div>
  );
}

export function StudioSidePreview({
  content,
  activeTab,
  resetSignal = 0,
}: {
  content: EnrollmentsPageContent;
  activeTab: StudioTab;
  resetSignal?: number;
}) {
  const programsSection = content.programsSection as ProgramsSectionWithHeading;
  const headingPrefix = programsSection.headingPrefix ?? "Comprehensive";
  const headingHighlight = programsSection.headingHighlight ?? "Training";
  const headingSuffix = programsSection.headingSuffix ?? "Programs";

  const activeMediaUrl =
    activeTab === "hero"
      ? normalizeStudioImageUrl(
          content.hero.imageUrl,
          DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl
        )
      : activeTab === "studio"
      ? normalizeStudioImageUrl(
          content.learningStudio.imageUrl,
          DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl
        )
      : normalizeStudioImageUrl(
          content.programsSection.programs[0]?.imageUrl,
          DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs[0].imageUrl
        );

  return (
    <div className="space-y-4 rounded-2xl border border-[#dce6f2] bg-gradient-to-b from-[#f4f8fd] to-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold tracking-wider text-[#4b637e] uppercase">
          Live Preview ·{" "}
          {activeTab === "hero"
            ? "Hero"
            : activeTab === "testimonials"
            ? "Testimonials"
            : activeTab}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#10243d] ring-1 ring-[#dce6f2]">
            {content.programsSection.programs.length} Courses
          </span>
          <span className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#10243d] ring-1 ring-[#dce6f2]">
            {content.testimonialsSection.items.length} Quotes
          </span>
        </div>
      </div>

      {activeTab === "hero" ? (
        <div className="space-y-4 rounded-2xl border border-[#dce6f2] bg-white p-4 shadow-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dce6f2] bg-[#f9fbfe] px-3 py-1 text-[10px] font-semibold tracking-wider text-[#3569a6] uppercase">
            <GraduationCap className="h-3 w-3" />
            {content.hero.badge || "TRAINING & MENTORSHIP"}
          </span>

          <h4 className="text-xl leading-snug font-extrabold text-[#10243d]">
            {content.hero.headlinePrefix}{" "}
            <span className="font-[Georgia,serif] italic text-[#2b638e]">
              {content.hero.headlineHighlight}
            </span>{" "}
            {content.hero.headlineSuffix}
          </h4>

          <p className="text-xs leading-relaxed text-[#4a657d]">
            {content.hero.description}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10243d] px-3.5 py-2 text-[11px] font-semibold text-white">
              {content.hero.primaryCtaLabel || "Explore Internship Tracks"}
              <ArrowRight className="h-3 w-3" />
            </span>
            <span className="rounded-full border border-[#c6d8ec] bg-white px-3.5 py-2 text-[11px] font-semibold text-[#10243d]">
              {content.hero.secondaryCtaLabel || "Hear From Our Team"}
            </span>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeMediaUrl}
            alt="Hero live preview"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl;
            }}
            className="h-48 w-full rounded-2xl border border-[#dce6f2] object-cover shadow-xs"
          />
        </div>
      ) : activeTab === "studio" ? (
        <div className="space-y-4 rounded-2xl border border-[#dce6f2] bg-white p-4 shadow-xs sm:p-5">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-[#f8fbff] px-3 py-1 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3569a6]" />
              {content.learningStudio.eyebrow || "LEARNING STUDIO"}
            </span>

            <h4 className="font-[Georgia,serif] text-xl leading-snug font-bold text-[#10243d]">
              {content.learningStudio.heading ||
                "Structured Practice Over Passive Lectures"}
            </h4>

            <p className="text-xs leading-relaxed text-[#64758a]">
              {content.learningStudio.description}
            </p>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeMediaUrl}
            alt="Learning studio live preview"
            onError={(e) => {
              e.currentTarget.src =
                DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl;
            }}
            className="h-44 w-full rounded-2xl border border-[#dce6f2] object-cover shadow-xs"
          />

          <div className="space-y-2.5">
            {content.learningStudio.items.map((item, idx) => (
              <div
                key={`${item.key}-${idx}`}
                className="flex items-start gap-3 rounded-2xl border border-[#dce6f2] bg-white p-3.5 shadow-[0_2px_8px_rgba(16,36,61,0.03)]"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0d2842] text-xs font-bold text-white">
                  {item.key}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#10243d]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#64758a]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === "programs" ? (
        <div className="space-y-3.5 rounded-2xl border border-[#dce6f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full border border-[#c6d8ec] bg-[#f4f8fd] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
              ✦ {content.programsSection.badge || "OUR PROGRAMS"}
            </span>
            <span className="text-[11px] font-semibold text-[#64758a]">
              {content.programsSection.programs.length} total
            </span>
          </div>

          <h4 className="font-[Georgia,serif] text-lg leading-snug font-bold text-[#10243d]">
            {headingPrefix}{" "}
            <span className="italic text-[#0f3d6b]">{headingHighlight}</span>{" "}
            {headingSuffix}
          </h4>

          <p className="text-xs text-[#64758a]">
            {content.programsSection.subtitle}
          </p>

          <div className="max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
            {content.programsSection.programs.map((prog, idx) => {
              const thumbUrl = normalizeStudioImageUrl(
                prog.imageUrl,
                DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs[0].imageUrl
              );
              return (
                <div
                  key={prog.id || idx}
                  className="flex items-start gap-3 rounded-xl border border-[#dce6f2] bg-[#f9fbfe] p-2.5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbUrl}
                    alt={prog.title}
                    onError={(e) => {
                      e.currentTarget.src =
                        DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs[0]
                          .imageUrl;
                    }}
                    className="h-14 w-20 shrink-0 rounded-lg border border-[#dce6f2] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold text-[#10243d]">
                        #{idx + 1} · {prog.title}
                      </p>
                      <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#0f3d6b] ring-1 ring-[#dce6f2]">
                        {prog.duration}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[#64758a]">
                      {prog.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <TestimonialsSidePreview
          section={content.testimonialsSection as TestimonialsWithMeta}
          resetSignal={resetSignal}
        />
      )}
    </div>
  );
}