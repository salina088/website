"use client";

import React from "react";
import { ArrowRight, GraduationCap } from "lucide-react";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  normalizeStudioImageUrl,
} from "../../../../lib/enrollmentsContent.shared";
import type { EnrollmentsPageContent, StudioTab } from "./studio.types";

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

export function StudioSidePreview({
  content,
  activeTab,
}: {
  content: EnrollmentsPageContent;
  activeTab: StudioTab;
}) {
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
      : activeTab === "programs"
      ? normalizeStudioImageUrl(
          content.programsSection.programs[0]?.imageUrl,
          DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs[0].imageUrl
        )
      : normalizeStudioImageUrl(
          content.testimonialsSection.items[0]?.imageUrl,
          DEFAULT_ENROLLMENTS_CONTENT.testimonialsSection.items[0].imageUrl
        );

  return (
    <div className="space-y-4 rounded-2xl border border-[#dce6f2] bg-gradient-to-b from-[#f4f8fd] to-white p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold tracking-wider text-[#4b637e] uppercase">
          Live Preview · {activeTab === "hero" ? "Hero" : activeTab}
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
      ) : (
        <div className="space-y-3 rounded-2xl border border-[#dce6f2] bg-white p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={activeMediaUrl}
            alt="Active section preview"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl;
            }}
            className="h-48 w-full rounded-xl border border-[#dce6f2] object-cover"
          />
          <p className="text-xs text-[#64758a]">
            {activeTab === "studio"
              ? content.learningStudio.heading
              : activeTab === "programs"
              ? content.programsSection.programs[0]?.title || "Training Programs"
              : content.testimonialsSection.items[0]?.author || "Team Quotes"}
          </p>
        </div>
      )}
    </div>
  );
}