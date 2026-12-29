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

const textareaCls = `${inputCls} min-h-[104px] resize-y text-sm font-medium leading-relaxed text-[#03203D] transition duration-200 focus:border-[#03203D] focus:ring-2 focus:ring-[#639CC5]/25`;

const emptyBoxCls =
  "rounded-2xl border border-dashed border-[#639CC5]/45 bg-[#F9FCFF] p-8 text-center text-xs font-semibold text-[#1B4F7C]";

const DEFAULT_IMAGE_BY_NAME: Record<string, string> = {
  "grace consultancy": "/images/grace.jpg",
  "omkara travels": "/images/omkara.jpg",
  "bhattarai furniture": "/images/bhattarai.jpg",
  "livo furniture": "/images/livo.jpg",
  "siya steels": "/images/siya.jpg",
};

export interface PartnerDraftItem {
  id: string;
  name: string;
  badge: string;
  category: string;
  description: string;
  summary?: string;
  href?: string;
  image?: string;
}

export interface PartnersSectionDraft {
  eyebrow?: string;
  heading?: string;
  highlightText?: string;
  subtitle?: string;
  ctaLabel?: string;
  items: PartnerDraftItem[];
}

interface ToastFeedback {
  type: "ok" | "err";
  text: string;
  title?: string;
}

interface PartnersTabProps {
  data: PartnersSectionDraft;
  onChange: (next: PartnersSectionDraft) => void;
  uploadingTarget?: string | null;
  setUploadingTarget?: (target: string | null) => void;
  setFeedback?: (fb: ToastFeedback | null) => void;
  onInspectImage?: (img: LightboxImage) => void;
}

function getDescription(item: PartnerDraftItem): string {
  if (typeof item.description === "string" && item.description.trim()) {
    return item.description;
  }
  if (typeof item.summary === "string" && item.summary.trim()) {
    return item.summary;
  }
  return item.description ?? item.summary ?? "";
}

function resolvePartnerImage(item: PartnerDraftItem): string {
  if (typeof item.image === "string" && item.image.trim()) {
    return item.image.trim();
  }
  const key = (item.name || "").trim().toLowerCase();
  return DEFAULT_IMAGE_BY_NAME[key] || "";
}

function buildBadge(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

export function PartnersTab({
  data,
  onChange,
  setFeedback,
  onInspectImage,
}: PartnersTabProps) {
  const [query, setQuery] = useState("");
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const items = Array.isArray(data.items) ? data.items : [];
  const activeItem =
    editingIdx !== null && editingIdx >= 0 && editingIdx < items.length
      ? items[editingIdx]
      : null;

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.map((item, idx) => ({ item, idx }));
    return items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) =>
        [item.name, item.badge, item.category, getDescription(item)]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q))
      );
  }, [items, query]);

  function updateSectionField<K extends keyof PartnersSectionDraft>(
    key: K,
    value: PartnersSectionDraft[K]
  ) {
    onChange({ ...data, [key]: value });
  }

  function handleAddPartner() {
    const idx = items.length + 1;
    const nextItems: PartnerDraftItem[] = [
      ...items,
      {
        id: `partner-${idx}-${Date.now()}`,
        name: "New Partner",
        badge: "NP",
        category: "Organization",
        description:
          "Describe how this partner collaborates with SynthBit for dependable daily operations.",
        summary:
          "Describe how this partner collaborates with SynthBit for dependable daily operations.",
        href: items[0]?.href || "/services",
        image: "",
      },
    ];
    onChange({ ...data, items: nextItems });
    setEditingIdx(nextItems.length - 1);
  }

  function handleMovePartner(idx: number, direction: -1 | 1) {
    const target = idx + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange({ ...data, items: copy });
    if (editingIdx === idx) {
      setEditingIdx(target);
    } else if (editingIdx === target) {
      setEditingIdx(idx);
    }
  }

  function handleRemovePartner(idx: number) {
    const nextItems = items.filter((_, i) => i !== idx);
    onChange({ ...data, items: nextItems });
    if (editingIdx === idx) {
      setEditingIdx(null);
    } else if (editingIdx !== null && editingIdx > idx) {
      setEditingIdx(editingIdx - 1);
    }
  }

  function updatePartnerAt(idx: number, patch: Partial<PartnerDraftItem>) {
    const current = items[idx];
    if (!current) return;
    const nextName = patch.name !== undefined ? patch.name : current.name;
    const nextDesc =
      patch.description !== undefined
        ? patch.description
        : patch.summary !== undefined
          ? patch.summary
          : getDescription(current);

    const updated: PartnerDraftItem = {
      ...current,
      ...patch,
      name: nextName,
      badge:
        patch.badge !== undefined
          ? patch.badge
          : current.badge || buildBadge(nextName),
      description: nextDesc,
      summary: nextDesc,
    };
    const nextItems = [...items];
    nextItems[idx] = updated;
    onChange({ ...data, items: nextItems });
  }

  async function handlePartnerFileChange(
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
      updatePartnerAt(idx, { image: dataUrl });
      setFeedback?.({
        type: "ok",
        title: "Logo updated",
        text: "Click Publish All to save this partner logo to MongoDB.",
      });
    } catch {
      setFeedback?.({
        type: "err",
        title: "Upload failed",
        text: "Could not read the selected image.",
      });
    }
  }

  if (editingIdx !== null && activeItem) {
    const currentDesc = getDescription(activeItem);
    const previewImage = resolvePartnerImage(activeItem);
    const hasCustomImage =
      typeof activeItem.image === "string" && activeItem.image.trim().length > 0;

    return (
      <section className={`${cardCls} space-y-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#639CC5]/25 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setEditingIdx(null)}
              className={secondaryBtnCls}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Table</span>
            </button>
            <div>
              <h2 className="text-lg font-extrabold text-[#03203D]">
                Edit Partner #{String(editingIdx + 1).padStart(2, "0")}
              </h2>
              <p className="text-xs font-medium text-[#1B4F7C]">
                Changes sync to the draft and publish to MongoDB with Publish All.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleRemovePartner(editingIdx)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-extrabold text-red-700 transition duration-200 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-100 hover:shadow-sm active:translate-y-0 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            <span>Delete</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className={labelCls}>Partner Name</label>
            <input
              className={inputCls}
              value={activeItem.name ?? ""}
              onChange={(e) =>
                updatePartnerAt(editingIdx, { name: e.target.value })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input
              className={inputCls}
              value={activeItem.category ?? ""}
              onChange={(e) =>
                updatePartnerAt(editingIdx, { category: e.target.value })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Badge Initials</label>
            <input
              className={inputCls}
              value={activeItem.badge ?? ""}
              onChange={(e) =>
                updatePartnerAt(editingIdx, { badge: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <div className="w-full max-w-xs">
            <label className={labelCls}>Logo Preview</label>
            <div
              onClick={() => {
                if (!previewImage || !onInspectImage) return;
                onInspectImage({
                  src: previewImage,
                  alt: activeItem.name || "Partner Logo",
                } as LightboxImage);
              }}
              className={`flex h-20 w-full items-center justify-center overflow-hidden rounded-xl border border-[#639CC5]/35 bg-white p-2 ${
                previewImage && onInspectImage
                  ? "cursor-pointer hover:border-[#03203D]"
                  : ""
              }`}
            >
              {previewImage ? (
                <img
                  src={previewImage}
                  alt={activeItem.name || "Partner logo"}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1B4F7C]/70">
                  <ImageIcon className="h-4 w-4" />
                  <span>No logo</span>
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
              onChange={(e) => handlePartnerFileChange(editingIdx, e)}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={secondaryBtnCls}
            >
              <Upload className="h-4 w-4" />
              <span>Change Image</span>
            </button>
            {hasCustomImage ? (
              <button
                type="button"
                onClick={() => updatePartnerAt(editingIdx, { image: "" })}
                className={secondaryBtnCls}
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Default</span>
              </button>
            ) : null}
          </div>
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea
            className={textareaCls}
            rows={4}
            value={currentDesc}
            onChange={(e) =>
              updatePartnerAt(editingIdx, {
                description: e.target.value,
                summary: e.target.value,
              })
            }
            placeholder="Write the description shown on the public partner card."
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
            Partnerships ({items.length})
          </h2>
          <p className="text-xs font-medium text-[#1B4F7C]">
            Click a row or Edit to manage partner details, descriptions, and row
            order.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#1B4F7C]/60" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search partners..."
              className={`${inputCls} w-56 pl-9`}
            />
          </div>
          <button
            type="button"
            onClick={handleAddPartner}
            className={`${primaryBtnCls} transition duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0`}
          >
            <Plus className="h-4 w-4" />
            <span>Add Partner</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className={labelCls}>Eyebrow</label>
          <input
            className={inputCls}
            value={data.eyebrow ?? ""}
            onChange={(e) => updateSectionField("eyebrow", e.target.value)}
            placeholder="Trusted Partnerships"
          />
        </div>
        <div>
          <label className={labelCls}>Heading</label>
          <input
            className={inputCls}
            value={data.heading ?? ""}
            onChange={(e) => updateSectionField("heading", e.target.value)}
            placeholder="Built With Our"
          />
        </div>
        <div>
          <label className={labelCls}>Highlight Word</label>
          <input
            className={inputCls}
            value={data.highlightText ?? ""}
            onChange={(e) =>
              updateSectionField("highlightText", e.target.value)
            }
            placeholder="Partners"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <label className={labelCls}>Section Description</label>
          <input
            className={inputCls}
            value={data.subtitle ?? ""}
            onChange={(e) => updateSectionField("subtitle", e.target.value)}
            placeholder="Organizations and teams that rely on SynthBit for dependable systems, clear workflows, and lasting tools."
          />
        </div>
        <div>
          <label className={labelCls}>Card Button Label</label>
          <input
            className={inputCls}
            value={data.ctaLabel ?? ""}
            onChange={(e) => updateSectionField("ctaLabel", e.target.value)}
            placeholder="Partner"
          />
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className={emptyBoxCls}>
          No partners match your filter. Click <strong>Add Partner</strong> to
          create one.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#639CC5]/30 bg-white">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#639CC5]/25 bg-[#F4F8FB] text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#1B4F7C]">
                <th className="whitespace-nowrap px-4 py-3">S.N.</th>
                <th className="whitespace-nowrap px-4 py-3">Partner</th>
                <th className="whitespace-nowrap px-4 py-3">Category</th>
                <th className="whitespace-nowrap px-4 py-3">Description</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#639CC5]/20">
              {filteredItems.map(({ item, idx }) => {
                const logoSrc = resolvePartnerImage(item);
                return (
                  <tr
                    key={item.id || `${item.name}-${idx}`}
                    onClick={() => setEditingIdx(idx)}
                    className="group cursor-pointer transition-all duration-200 hover:bg-gradient-to-r hover:from-[#EEF5FC] hover:via-[#F6FAFE] hover:to-[#EEF5FC] hover:shadow-[inset_4px_0_0_#03203D]"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#1B4F7C] transition-colors duration-200 group-hover:text-[#03203D]">
                      {String(idx + 1).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {logoSrc ? (
                          <div className="flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#639CC5]/35 bg-white p-1">
                            <img
                              src={logoSrc}
                              alt={`${item.name} logo`}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#639CC5]/35 bg-[#EEF5FC] text-[10px] font-black text-[#03203D] transition duration-200 group-hover:scale-105 group-hover:border-[#03203D]/35 group-hover:bg-[#03203D] group-hover:text-white">
                            {item.badge || buildBadge(item.name)}
                          </span>
                        )}
                        <span className="font-extrabold text-[#03203D] transition-transform duration-200 group-hover:translate-x-0.5">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-[#639CC5]/35 bg-[#EEF5FC] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#03203D]">
                        {item.category || "Partner"}
                      </span>
                    </td>
                    <td className="min-w-[260px] max-w-xl px-4 py-3.5 text-sm font-medium leading-relaxed text-[#03203D]">
                      <p className="whitespace-normal">{getDescription(item)}</p>
                    </td>
                    <td
                      className="px-4 py-3.5 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleMovePartner(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${item.name} up`}
                          className="rounded-lg border border-[#639CC5]/30 bg-white p-1.5 text-[#03203D] transition duration-200 hover:-translate-y-0.5 hover:border-[#03203D]/35 hover:bg-[#EEF5FC] hover:shadow-xs active:translate-y-0 disabled:opacity-40 disabled:hover:translate-y-0 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMovePartner(idx, 1)}
                          disabled={idx === items.length - 1}
                          aria-label={`Move ${item.name} down`}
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
                          onClick={() => handleRemovePartner(idx)}
                          aria-label={`Delete ${item.name}`}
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