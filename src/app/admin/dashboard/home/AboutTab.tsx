"use client";

import React from "react";
import { Building2, Maximize2, Pencil, Sparkles, X } from "lucide-react";
import type { AboutSynthBitCmsData } from "../../../../components/home/AboutSynthBit";
import { MediaUploadField } from "./ImageLightbox";
import {
  cardCls,
  inputCls,
  labelCls,
  primaryBtnCls,
  rowTopicCls,
  topicHighlightCls,
  uploadSectionImage,
  type FeedbackSetter,
  type LightboxImage,
} from "./shared";

interface AboutTabProps {
  data: AboutSynthBitCmsData;
  onChange: (next: AboutSynthBitCmsData) => void;
  editing: boolean;
  onEditingChange: (next: boolean) => void;
  uploadingTarget: string | null;
  setUploadingTarget: (key: string | null) => void;
  setFeedback: FeedbackSetter;
  onInspectImage: (img: LightboxImage) => void;
}

export function AboutTab({
  data,
  onChange,
  editing,
  onEditingChange,
  uploadingTarget,
  setUploadingTarget,
  setFeedback,
  onInspectImage,
}: AboutTabProps) {
  return (
    <section className={cardCls}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#639CC5]/30 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#03203D]">
            <span className={topicHighlightCls}>About SynthBit</span>
          </h2>
          <p className="mt-1.5 text-xs font-semibold text-[#1B4F7C]">
            Edit copy and team media on the left; inspect the live editorial layout on the right.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onEditingChange(!editing)}
          className={primaryBtnCls}
        >
          {editing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
          <span>{editing ? "Hide Form" : "Edit About"}</span>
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
                <span className={rowTopicCls}>Edit About Details</span>
              </h3>
              <span className="text-[11px] font-bold text-[#1B4F7C]">
                Draft Synced
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Heading</label>
                <input
                  className={inputCls}
                  value={data.heading}
                  onChange={(e) =>
                    onChange({ ...data, heading: e.target.value })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Highlight Text</label>
                <input
                  className={inputCls}
                  value={data.highlightText}
                  onChange={(e) =>
                    onChange({ ...data, highlightText: e.target.value })
                  }
                />
              </div>
            </div>

            <MediaUploadField
              label="Team Image"
              value={data.imageUrl}
              alt="About SynthBit"
              aspect="wide"
              uploading={uploadingTarget === "about"}
              onInspect={onInspectImage}
              onUpload={(file) =>
                void uploadSectionImage({
                  targetKey: "about",
                  folder: "about",
                  file,
                  setUploadingTarget,
                  setFeedback,
                  onApplied: (url) => onChange({ ...data, imageUrl: url }),
                })
              }
              onRemove={() => onChange({ ...data, imageUrl: "" })}
            />

            <div>
              <label className={labelCls}>Paragraph 1</label>
              <textarea
                rows={3}
                className={inputCls}
                value={data.paragraphOne}
                onChange={(e) =>
                  onChange({ ...data, paragraphOne: e.target.value })
                }
              />
            </div>

            <div>
              <label className={labelCls}>Paragraph 2</label>
              <textarea
                rows={3}
                className={inputCls}
                value={data.paragraphTwo}
                onChange={(e) =>
                  onChange({ ...data, paragraphTwo: e.target.value })
                }
              />
            </div>
          </div>
        )}

        <div
          className={`${
            editing
              ? "lg:col-span-5 lg:sticky lg:top-6"
              : "mx-auto max-w-4xl w-full"
          } relative overflow-hidden rounded-[24px] border border-[#639CC5]/40 bg-gradient-to-br from-white via-[#F5F9FD] to-[#E3EFF9] p-6 shadow-[0_18px_40px_-24px_rgba(3,32,61,0.32)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#639CC5]/75 space-y-5`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#639CC5]/35 bg-white/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#1B4F7C]">
              <Sparkles className="w-3 h-3 text-[#3A75A3]" />
              Live Preview
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B4F7C]">
              <Building2 className="w-3.5 h-3.5" />
              Editorial Card
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl sm:text-[1.75rem] font-extrabold tracking-[-0.03em] text-[#03203D] leading-tight">
              <span className="block">{data.heading}</span>
              <span className="sb-home-serif italic font-bold bg-gradient-to-r from-[#1B4F7C] via-[#3A75A3] to-[#639CC5] bg-clip-text text-transparent">
                {data.highlightText}
              </span>
            </h3>
            <p className="text-xs sm:text-sm font-semibold leading-relaxed text-[#1B4F7C]">
              {data.paragraphOne}
            </p>
            <p className="text-xs sm:text-sm font-semibold leading-relaxed text-[#03203D]/80">
              {data.paragraphTwo}
            </p>
          </div>

          {data.imageUrl ? (
            <button
              type="button"
              onClick={() =>
                onInspectImage({ src: data.imageUrl, alt: "About SynthBit" })
              }
              className="group relative block w-full overflow-hidden rounded-2xl border border-[#639CC5]/40 bg-white shadow-sm cursor-pointer"
            >
              <img
                src={data.imageUrl}
                alt="About SynthBit"
                className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-extrabold text-[#03203D] shadow-md border border-[#639CC5]/35 group-hover:bg-[#1B4F7C] group-hover:text-white transition-colors">
                <Maximize2 className="w-3.5 h-3.5" /> Full Screen
              </span>
            </button>
          ) : (
            <div className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-[#639CC5]/50 bg-white/80 text-xs font-bold text-[#1B4F7C]">
              No team image uploaded yet
            </div>
          )}
        </div>
      </div>
    </section>
  );
}