"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import {
  cardCls,
  inputCls,
  labelCls,
  primaryBtnCls,
  type LightboxImage,
} from "./shared";

const secondaryBtnCls =
  "inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/45 bg-white px-3.5 py-2 text-xs font-extrabold text-[#03203D] transition duration-200 hover:-translate-y-0.5 hover:border-[#03203D]/40 hover:bg-[#EEF5FC] hover:shadow-sm active:translate-y-0 cursor-pointer";

const textareaCls = `${inputCls} min-h-[96px] resize-y text-sm font-medium leading-relaxed text-[#03203D] transition duration-200 focus:border-[#03203D] focus:ring-2 focus:ring-[#639CC5]/25`;

const emptyBoxCls =
  "rounded-2xl border border-dashed border-[#639CC5]/45 bg-[#F9FCFF] p-8 text-center text-xs font-semibold text-[#1B4F7C]";

export interface ExpertiseTrackDraft {
  id: string;
  num?: string;
  code?: string;
  badge?: string;
  href?: string;
  title: string;
  shortSubtitle: string;
  shortSummary?: string;
  description: string;
  pills: string[];
  highlights?: string[];
  image?: string;
  ctaLabel?: string;
}

export interface ExpertiseSectionDraft {
  eyebrow?: string;
  heading?: string;
  highlightText?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  trackCtaLabel?: string;
  tracks: ExpertiseTrackDraft[];
}

interface ToastFeedback {
  type: "ok" | "err";
  text: string;
  title?: string;
}

interface ExpertiseTabProps {
  data: ExpertiseSectionDraft;
  onChange: (next: ExpertiseSectionDraft) => void;
  uploadingTarget?: string | null;
  setUploadingTarget?: (target: string | null) => void;
  setFeedback?: (fb: ToastFeedback | null) => void;
  onInspectImage?: (img: LightboxImage) => void;
}

function reindexTracks(tracks: ExpertiseTrackDraft[]): ExpertiseTrackDraft[] {
  return tracks.map((track, idx) => {
    const code = String(idx + 1).padStart(2, "0");
    return { ...track, num: code, code };
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

export function ExpertiseTab({
  data,
  onChange,
  setFeedback,
  onInspectImage,
}: ExpertiseTabProps) {
  const [query, setQuery] = useState("");
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const tracks = Array.isArray(data.tracks) ? data.tracks : [];
  const activeTrack =
    editingIdx !== null && editingIdx >= 0 && editingIdx < tracks.length
      ? tracks[editingIdx]
      : null;

  const filteredTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tracks.map((track, idx) => ({ track, idx }));
    return tracks
      .map((track, idx) => ({ track, idx }))
      .filter(({ track }) =>
        [
          track.code,
          track.num,
          track.badge,
          track.title,
          track.shortSubtitle,
          track.description,
          ...(track.pills ?? []),
        ]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q))
      );
  }, [query, tracks]);

  function updateField<K extends keyof ExpertiseSectionDraft>(
    key: K,
    value: ExpertiseSectionDraft[K]
  ) {
    onChange({ ...data, [key]: value });
  }

  function handleAddTrack() {
    const nextCode = String(tracks.length + 1).padStart(2, "0");
    const nextTracks = reindexTracks([
      ...tracks,
      {
        id: `${nextCode}-${Date.now()}`,
        num: nextCode,
        code: nextCode,
        badge: "TRACK",
        href: tracks[0]?.href || "/services",
        title: "New Expertise Track",
        shortSubtitle: "Clear outcomes for daily operations",
        shortSummary: "Clear outcomes for daily operations",
        description:
          "Describe how this capability helps client teams ship faster and maintain reliability.",
        pills: ["Strategy", "Execution", "Support"],
        highlights: ["Strategy", "Execution", "Support"],
        image: "",
        ctaLabel: data.trackCtaLabel || "EXPLORE TRACK",
      },
    ]);
    onChange({ ...data, tracks: nextTracks });
    setEditingIdx(nextTracks.length - 1);
  }

  function handleMoveTrack(idx: number, direction: -1 | 1) {
    const target = idx + direction;
    if (target < 0 || target >= tracks.length) return;
    const copy = [...tracks];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    const nextTracks = reindexTracks(copy);
    onChange({ ...data, tracks: nextTracks });
    if (editingIdx === idx) {
      setEditingIdx(target);
    } else if (editingIdx === target) {
      setEditingIdx(idx);
    }
  }

  function handleRemoveTrack(idx: number) {
    const nextTracks = reindexTracks(tracks.filter((_, i) => i !== idx));
    onChange({ ...data, tracks: nextTracks });
    if (editingIdx === idx) {
      setEditingIdx(null);
    } else if (editingIdx !== null && editingIdx > idx) {
      setEditingIdx(editingIdx - 1);
    }
  }

  function updateTrackAt(idx: number, patch: Partial<ExpertiseTrackDraft>) {
    const current = tracks[idx];
    if (!current) return;
    const updated: ExpertiseTrackDraft = {
      ...current,
      ...patch,
      shortSummary:
        patch.shortSubtitle !== undefined
          ? patch.shortSubtitle
          : (patch.shortSummary ?? current.shortSubtitle ?? current.shortSummary),
      highlights:
        patch.pills !== undefined
          ? patch.pills
          : (patch.highlights ?? current.pills ?? current.highlights),
    };
    const nextTracks = [...tracks];
    nextTracks[idx] = updated;
    onChange({ ...data, tracks: nextTracks });
  }

  async function handleTrackFileChange(
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFeedback?.({
        type: "err",
        title: "Invalid file",
        text: "Please choose an image file (PNG, JPG, WebP, or SVG).",
      });
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      updateTrackAt(idx, { image: dataUrl });
      setFeedback?.({
        type: "ok",
        title: "Track image updated",
        text: "Click Publish All to save this expertise image to MongoDB.",
      });
    } catch {
      setFeedback?.({
        type: "err",
        title: "Upload failed",
        text: "Could not read the selected image.",
      });
    }
  }

  if (editingIdx !== null && activeTrack) {
    const pillsText = (activeTrack.pills ?? []).join(", ");
    const trackNumber =
      activeTrack.code ||
      activeTrack.num ||
      String(editingIdx + 1).padStart(2, "0");
    const previewImage =
      typeof activeTrack.image === "string" ? activeTrack.image.trim() : "";

    return (
      <section className={`${cardCls} space-y-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#639CC5]/25 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingIdx(null)}
              className={secondaryBtnCls}
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
              <span>Back to Table</span>
            </button>
            <div>
              <h2 className="text-lg font-extrabold text-[#03203D]">
                Edit Track #{trackNumber}
              </h2>
              <p className="text-xs font-medium text-[#1B4F7C]">
                Changes sync to the draft and publish with Publish All.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleRemoveTrack(editingIdx)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-extrabold text-red-700 transition duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-100 hover:shadow-sm active:translate-y-0 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelCls}>Title</label>
            <input
              className={inputCls}
              value={activeTrack.title ?? ""}
              onChange={(e) =>
                updateTrackAt(editingIdx, { title: e.target.value })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Subtitle</label>
            <input
              className={inputCls}
              value={activeTrack.shortSubtitle ?? ""}
              onChange={(e) =>
                updateTrackAt(editingIdx, { shortSubtitle: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="w-full max-w-xs">
            <label className={labelCls}>Track Image Preview</label>
            <div
              onClick={() => {
                if (!previewImage || !onInspectImage) return;
                onInspectImage({
                  src: previewImage,
                  alt: activeTrack.title || "Expertise Track Image",
                } as LightboxImage);
              }}
              className={`flex h-24 w-full items-center justify-center overflow-hidden rounded-xl border border-[#639CC5]/35 bg-white p-2 ${
                previewImage && onInspectImage
                  ? "cursor-pointer hover:border-[#03203D]"
                  : ""
              }`}
            >
              {previewImage ? (
                <img
                  src={previewImage}
                  alt={activeTrack.title || "Expertise track image"}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1B4F7C]/70">
                  <ImageIcon className="h-4 w-4" />
                  <span>No image</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleTrackFileChange(editingIdx, e)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={secondaryBtnCls}
            >
              <Upload className="h-4 w-4" />
              <span>Change Image</span>
            </button>
            {previewImage ? (
              <button
                type="button"
                onClick={() => updateTrackAt(editingIdx, { image: "" })}
                className={secondaryBtnCls}
              >
                <RotateCcw className="h-4 w-4" />
                <span>Remove Image</span>
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <label className={labelCls}>Track CTA Label</label>
          <input
            className={inputCls}
            value={
              activeTrack.ctaLabel ?? data.trackCtaLabel ?? "EXPLORE TRACK"
            }
            onChange={(e) =>
              updateTrackAt(editingIdx, { ctaLabel: e.target.value })
            }
          />
        </div>

        <div>
          <label className={labelCls}>Summary / Description</label>
          <textarea
            className={textareaCls}
            rows={4}
            value={activeTrack.description ?? ""}
            onChange={(e) =>
              updateTrackAt(editingIdx, { description: e.target.value })
            }
          />
        </div>

        <div>
          <label className={labelCls}>Highlights / Pills (comma-separated)</label>
          <input
            className={inputCls}
            value={pillsText}
            onChange={(e) => {
              const pills = e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
              updateTrackAt(editingIdx, { pills });
            }}
          />
        </div>
      </section>
    );
  }

  return (
    <section className={`${cardCls} space-y-6`}>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#639CC5]/25 pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#03203D]">
            Expertise ({tracks.length})
          </h2>
          <p className="text-xs font-medium text-[#1B4F7C]">
            Click a row or Edit to manage details, reorder rows, or update
            section copy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#1B4F7C]/60" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search expertise..."
              className={`${inputCls} w-56 pl-9`}
            />
          </div>
          <button
            type="button"
            onClick={handleAddTrack}
            className={`${primaryBtnCls} transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0`}
          >
            <Plus className="h-4 w-4" />
            <span>Add Track</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className={labelCls}>Eyebrow</label>
          <input
            className={inputCls}
            value={data.eyebrow ?? ""}
            onChange={(e) => updateField("eyebrow", e.target.value)}
            placeholder="WHAT WE DO TOGETHER"
          />
        </div>
        <div>
          <label className={labelCls}>Heading</label>
          <input
            className={inputCls}
            value={data.heading ?? ""}
            onChange={(e) => updateField("heading", e.target.value)}
            placeholder="Built For How"
          />
        </div>
        <div>
          <label className={labelCls}>Highlight Word</label>
          <input
            className={inputCls}
            value={data.highlightText ?? ""}
            onChange={(e) => updateField("highlightText", e.target.value)}
            placeholder="Real Teams Work"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className={labelCls}>Description</label>
          <input
            className={inputCls}
            value={data.subtitle ?? ""}
            onChange={(e) => updateField("subtitle", e.target.value)}
            placeholder="Clean systems, thoughtful visuals, and steady support that make everyday work feel effortless."
          />
        </div>
        <div>
          <label className={labelCls}>Header CTA Label</label>
          <input
            className={inputCls}
            value={data.ctaLabel ?? ""}
            onChange={(e) => updateField("ctaLabel", e.target.value)}
            placeholder="View All Services"
          />
        </div>
      </div>

      {filteredTracks.length === 0 ? (
        <div className={emptyBoxCls}>
          No expertise tracks match your filter. Click <strong>Add Track</strong>{" "}
          to create one.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#639CC5]/30 bg-white">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#639CC5]/25 bg-[#F4F8FB] text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#1B4F7C]">
                <th className="whitespace-nowrap px-4 py-3">S.N.</th>
                <th className="whitespace-nowrap px-4 py-3">Track</th>
                <th className="whitespace-nowrap px-4 py-3">Badge</th>
                <th className="whitespace-nowrap px-4 py-3">Summary</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#639CC5]/20">
              {filteredTracks.map(({ track, idx }) => {
                const trackImg =
                  typeof track.image === "string" ? track.image.trim() : "";
                return (
                  <tr
                    key={track.id || `${track.code ?? track.num ?? idx}-${idx}`}
                    onClick={() => setEditingIdx(idx)}
                    className="group relative cursor-pointer transition-all duration-200 hover:bg-gradient-to-r hover:from-[#EEF5FC] hover:via-[#F6FAFE] hover:to-[#EEF5FC] hover:shadow-[inset_4px_0_0_#03203D]"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#1B4F7C] transition-colors duration-200 group-hover:text-[#03203D]">
                      {track.code ||
                        track.num ||
                        String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {trackImg ? (
                          <div className="flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#639CC5]/35 bg-white p-1">
                            <img
                              src={trackImg}
                              alt={`${track.title} preview`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : null}
                        <div>
                          <div className="font-extrabold text-[#03203D] transition-transform duration-200 group-hover:translate-x-0.5">
                            {track.title}
                          </div>
                          <div className="text-xs text-[#1B4F7C] transition-colors duration-200 group-hover:text-[#03203D]">
                            {track.shortSubtitle}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-[#639CC5]/35 bg-[#EEF5FC] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#03203D] transition duration-200 group-hover:scale-105 group-hover:border-[#03203D]/35 group-hover:bg-[#03203D] group-hover:text-white">
                        {track.badge || "TRACK"}
                      </span>
                    </td>
                    <td className="min-w-[260px] max-w-xl px-4 py-3.5 text-sm font-medium leading-relaxed text-[#03203D]">
                      <p className="whitespace-normal">{track.description}</p>
                    </td>
                    <td
                      className="px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMoveTrack(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${track.title} up`}
                          className="rounded-lg border border-[#639CC5]/30 bg-white p-1.5 text-[#03203D] transition duration-200 hover:-translate-y-0.5 hover:border-[#03203D]/35 hover:bg-[#EEF5FC] hover:shadow-xs active:translate-y-0 disabled:opacity-40 disabled:hover:translate-y-0 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveTrack(idx, 1)}
                          disabled={idx === tracks.length - 1}
                          aria-label={`Move ${track.title} down`}
                          className="rounded-lg border border-[#639CC5]/30 bg-white p-1.5 text-[#03203D] transition duration-200 hover:-translate-y-0.5 hover:border-[#03203D]/35 hover:bg-[#EEF5FC] hover:shadow-xs active:translate-y-0 disabled:opacity-40 disabled:hover:translate-y-0 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingIdx(idx)}
                          className={secondaryBtnCls}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveTrack(idx)}
                          aria-label={`Delete ${track.title}`}
                          className="rounded-xl border border-red-200 bg-red-50 p-2 text-red-700 transition duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-100 hover:shadow-xs active:translate-y-0 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}