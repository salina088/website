"use client";

import React from "react";
import { Pencil, Sparkles, X } from "lucide-react";
import type { HomePageCmsPayload } from "../../../../components/admin/context";
import {
  cardCls,
  inputCls,
  labelCls,
  primaryBtnCls,
  rowTopicCls,
  topicHighlightCls,
  type HeroDraft,
} from "./shared";

interface HeroTabProps {
  hero: HeroDraft;
  onChange: (next: HomePageCmsPayload["hero"]) => void;
  editing: boolean;
  onEditingChange: (next: boolean) => void;
}

export function HeroTab({
  hero,
  onChange,
  editing,
  onEditingChange,
}: HeroTabProps) {
  const heroHighlight = hero.gradientHighlight ?? hero.highlightText ?? "";
  const heroPrimaryCta =
    hero.primaryCtaLabel ?? hero.primaryCta ?? "Explore Our Services";
  const heroSecondaryCta =
    hero.secondaryCtaLabel ?? hero.secondaryCta ?? "Inside SynthBit";

  return (
    <section className={cardCls}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#639CC5]/30 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#03203D]">
            <span className={topicHighlightCls}>Hero Section</span>
          </h2>
          <p className="mt-1.5 text-xs font-semibold text-[#1B4F7C]">
            Edit fields on the left and watch the live hero preview update on the right.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onEditingChange(!editing)}
          className={primaryBtnCls}
        >
          {editing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
          <span>{editing ? "Hide Form" : "Edit Hero"}</span>
        </button>
      </div>

      <div
        className={`grid grid-cols-1 gap-6 items-start ${
          editing ? "lg:grid-cols-12" : "lg:grid-cols-1"
        }`}
      >
        {editing && (
          <div className="lg:col-span-7 rounded-[24px] border border-[#639CC5]/35 bg-white/95 p-5 sm:p-6 space-y-4 shadow-[0_14px_34px_-24px_rgba(3,32,61,0.25)] transition-all duration-200 hover:border-[#639CC5]/65">
            <div className="flex items-center justify-between gap-2 pb-1">
              <h3 className="text-sm font-extrabold text-[#03203D]">
                <span className={rowTopicCls}>Edit Hero Details</span>
              </h3>
              <span className="text-[11px] font-bold text-[#1B4F7C]">
                Draft Synced
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Tagline Pill</label>
                <input
                  className={inputCls}
                  value={hero.tagline}
                  onChange={(e) =>
                    onChange({
                      ...hero,
                      tagline: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Headline</label>
                <input
                  className={inputCls}
                  value={hero.headline}
                  onChange={(e) =>
                    onChange({
                      ...hero,
                      headline: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Gradient Highlight</label>
                <input
                  className={inputCls}
                  value={heroHighlight}
                  onChange={(e) =>
                    onChange({
                      ...hero,
                      highlightText: e.target.value,
                      gradientHighlight: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Subheadline</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={hero.subheadline}
                  onChange={(e) =>
                    onChange({
                      ...hero,
                      subheadline: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Primary CTA</label>
                <input
                  className={inputCls}
                  value={heroPrimaryCta}
                  onChange={(e) =>
                    onChange({
                      ...hero,
                      primaryCta: e.target.value,
                      primaryCtaLabel: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Secondary CTA</label>
                <input
                  className={inputCls}
                  value={heroSecondaryCta}
                  onChange={(e) =>
                    onChange({
                      ...hero,
                      secondaryCta: e.target.value,
                      secondaryCtaLabel: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
            </div>
          </div>
        )}

        <div
          className={`${
            editing
              ? "lg:col-span-5 lg:sticky lg:top-6"
              : "mx-auto max-w-3xl w-full"
          } relative overflow-hidden rounded-[24px] border border-[#639CC5]/40 bg-gradient-to-br from-white via-[#F5F9FD] to-[#E3EFF9] px-6 py-9 text-center shadow-[0_18px_40px_-24px_rgba(3,32,61,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#639CC5]/75`}
        >
          <div className="mb-5 flex items-center justify-start text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-[#639CC5]/35 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1B4F7C]">
              <Sparkles className="w-3 h-3 text-[#346E9C]" />
              Live Preview
            </span>
          </div>

          <span className="inline-flex rounded-full border border-[#639CC5]/45 bg-white px-4 py-1 text-[10px] font-extrabold tracking-[0.2em] text-[#03203D] uppercase">
            {hero.tagline || "SOFTWARE ENGINEERED"}
          </span>

          <h3 className="mt-4 text-3xl sm:text-[2.2rem] font-extrabold tracking-[-0.03em] text-[#03203D] leading-tight">
            <span className="block">{hero.headline}</span>
            <span className="sb-home-serif italic font-bold bg-gradient-to-r from-[#1B4F7C] via-[#3A75A3] to-[#639CC5] bg-clip-text text-transparent">
              {heroHighlight}
            </span>
          </h3>

          <div className="mt-3 mx-auto flex w-52 items-center justify-center gap-1.5">
            <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#639CC5] to-[#1B4F7C]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#1B4F7C]" />
          </div>

          <p className="mt-4 mx-auto max-w-md text-sm font-semibold leading-relaxed text-[#1B4F7C]">
            {hero.subheadline}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <span className="rounded-full bg-gradient-to-r from-[#1B4F7C] via-[#346E9C] to-[#639CC5] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_20px_-12px_rgba(27,79,124,0.65)] transition-transform duration-150 hover:-translate-y-0.5">
              {heroPrimaryCta} →
            </span>
            <span className="rounded-full border border-[#639CC5]/45 bg-white px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#03203D] transition-colors hover:bg-[#EEF5FC]">
              {heroSecondaryCta}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}