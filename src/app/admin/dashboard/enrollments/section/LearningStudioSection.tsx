"use client";

import React, { useEffect, useRef, useState } from "react";
import { Maximize2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  type EnrollmentsPageContent,
  type LearningStudioItem,
} from "../studio.types";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  normalizeStudioImageUrl,
} from "../../../../../lib/enrollmentsContent.shared";
import type { StudioNotifyType } from "./HeroSection";

function cloneStudio(
  studio: EnrollmentsPageContent["learningStudio"]
): EnrollmentsPageContent["learningStudio"] {
  return {
    ...studio,
    items: studio.items.map((item) => ({ ...item })),
  };
}

function nextCardKey(index: number): string {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return letters[index] ?? String(index + 1);
}

function LightboxOverlayButton({
  onClick,
  label = "View full screen",
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="group/lb absolute inset-0 flex cursor-pointer items-center justify-center bg-[#03203D]/0 text-white opacity-0 transition hover:bg-[#03203D]/45 hover:opacity-100 focus:bg-[#03203D]/45 focus:opacity-100 focus:outline-none"
    >
      <Maximize2 className="h-5 w-5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-transform duration-150 group-hover/lb:scale-110 group-focus/lb:scale-110" />
    </button>
  );
}

function ImageLightboxModal({
  src,
  alt,
  onClose,
}: {
  src: string | null;
  alt: string;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!src) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt || "Full screen image preview"}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#03203D]/90 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-[#091A2C] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <p className="truncate text-sm font-bold">{alt || "Image Preview"}</p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
          >
            <X className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>
        <div className="flex max-h-[84vh] items-center justify-center bg-black/45 p-4 sm:p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="max-h-[76vh] w-auto max-w-full rounded-2xl object-contain"
          />
        </div>
      </div>
    </div>
  );
}

export function LearningStudioSection({
  studio,
  onChange,
  onUpdateItem,
  onNotify,
}: {
  studio: EnrollmentsPageContent["learningStudio"];
  onChange: (next: EnrollmentsPageContent["learningStudio"]) => void;
  onUpdateItem: (index: number, patch: Partial<LearningStudioItem>) => void;
  onNotify?: (type: StudioNotifyType, title: string, message: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);
  const inlineImgRef = useRef<HTMLImageElement | null>(null);
  const modalImgRef = useRef<HTMLImageElement | null>(null);

  const [studioModalOpen, setStudioModalOpen] = useState(false);
  const [draft, setDraft] = useState<EnrollmentsPageContent["learningStudio"]>(
    () => cloneStudio(studio)
  );
  const [uploading, setUploading] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(
    null
  );

  // Feature card modal state (supports both Add and Edit)
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editingCardIdx, setEditingCardIdx] = useState<number | null>(null);
  const [cardDraft, setCardDraft] = useState<LearningStudioItem>({
    key: "A",
    title: "",
    description: "",
  });

  function openStudioModal() {
    setDraft(cloneStudio(studio));
    setStudioModalOpen(true);
  }

  function handleStudioCancel() {
    setDraft(cloneStudio(studio));
    setStudioModalOpen(false);
  }

  function handleStudioDone() {
    onChange(cloneStudio(draft));
    setStudioModalOpen(false);
    onNotify?.(
      "info",
      "Learning Studio Updated",
      "Draft changes applied. Click Publish All to save to MongoDB."
    );
  }

  function openAddCardModal() {
    const key = nextCardKey(studio.items.length);
    setEditingCardIdx(null);
    setCardDraft({
      key,
      title: "",
      description: "",
    });
    setCardModalOpen(true);
  }

  function openEditCardModal(index: number) {
    const item = studio.items[index];
    if (!item) return;
    setEditingCardIdx(index);
    setCardDraft({ ...item });
    setCardModalOpen(true);
  }

  function handleSaveCardModal() {
    const cleanTitle = cardDraft.title.trim() || `Feature ${cardDraft.key}`;
    const cleanDesc = cardDraft.description.trim();

    if (editingCardIdx === null) {
      const nextItems = [
        ...studio.items,
        {
          key: cardDraft.key.trim() || nextCardKey(studio.items.length),
          title: cleanTitle,
          description: cleanDesc,
        },
      ];
      onChange({ ...studio, items: nextItems });
      onNotify?.("info", "Card Added", "Added feature card to draft.");
    } else {
      onUpdateItem(editingCardIdx, {
        key: cardDraft.key.trim() || nextCardKey(editingCardIdx),
        title: cleanTitle,
        description: cleanDesc,
      });
      onNotify?.("info", "Card Updated", "Updated feature card in draft.");
    }
    setCardModalOpen(false);
  }

  function handleDeleteCard(index: number) {
    const nextItems = studio.items.filter((_, i) => i !== index);
    onChange({ ...studio, items: nextItems });
    onNotify?.("info", "Card Deleted", "Removed feature card from draft.");
  }

  async function uploadImageFile(file: File, target: "inline" | "modal") {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      const uploadedUrl = json?.url || json?.secure_url || json?.data?.url;

      if (!res.ok || !uploadedUrl) {
        throw new Error(
          json?.message || "Upload endpoint did not return a URL."
        );
      }

      const nextUrl = String(uploadedUrl);
      if (target === "inline") {
        onChange({ ...studio, imageUrl: nextUrl });
        onNotify?.(
          "success",
          "Image Uploaded",
          "Learning Studio image updated. Click Publish All to save."
        );
      } else {
        setDraft((prev) => ({ ...prev, imageUrl: nextUrl }));
        onNotify?.(
          "success",
          "Image Uploaded",
          "Updated in modal. Click Done, then Publish All."
        );
      }
    } catch (err) {
      onNotify?.(
        "warning",
        "Upload Failed",
        err instanceof Error
          ? err.message
          : "Could not upload file. Check /api/upload configuration."
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleInlineFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await uploadImageFile(file, "inline");
  }

  async function handleModalFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await uploadImageFile(file, "modal");
  }

  const previewUrl = normalizeStudioImageUrl(
    studio.imageUrl,
    DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl
  );
  const draftPreviewUrl = normalizeStudioImageUrl(
    draft.imageUrl,
    DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl
  );

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#10243d]">
            Learning Studio Section
          </h3>
          <p className="text-xs text-[#64758a]">
            Edit fields directly or use Edit / Add / Delete, then click Publish
            All.
          </p>
        </div>

        <button
          type="button"
          onClick={openStudioModal}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1.5 text-xs font-semibold text-[#0f3d6b] transition hover:bg-[#e6f0fb]"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>
      </div>

      <div className="space-y-4 rounded-2xl border border-[#dce6f2] bg-[#fafcff] p-4">
        <p className="font-mono text-[11px] font-bold tracking-wider text-[#3569a6] uppercase">
          Studio Content
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Eyebrow</label>
            <input
              className={INPUT_CLASS}
              value={studio.eyebrow}
              onChange={(e) => onChange({ ...studio, eyebrow: e.target.value })}
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Heading</label>
            <input
              className={INPUT_CLASS}
              value={studio.heading}
              onChange={(e) => onChange({ ...studio, heading: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Studio Image</label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleInlineFileChange}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#b9d0ea] bg-white px-3.5 py-2 text-xs font-semibold text-[#0f3d6b] transition hover:bg-[#eef4fc] disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading..." : "Choose File"}
            </button>

            <div className="group relative inline-flex h-12 w-20 overflow-hidden rounded-xl border border-[#dce6f2] bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={inlineImgRef}
                src={previewUrl}
                alt="Learning studio thumbnail"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fb) {
                    e.currentTarget.dataset.fb = "1";
                    e.currentTarget.src =
                      DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl;
                  }
                }}
                className="h-full w-full object-cover"
              />
              <LightboxOverlayButton
                label="View learning studio image full screen"
                onClick={() =>
                  setLightbox({
                    src: inlineImgRef.current?.currentSrc || previewUrl,
                    alt: "Learning studio thumbnail",
                  })
                }
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onChange({ ...studio, imageUrl: "" });
                onNotify?.(
                  "info",
                  "Image Cleared",
                  "Removed studio image from draft."
                );
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Description</label>
          <textarea
            rows={3}
            className={INPUT_CLASS}
            value={studio.description}
            onChange={(e) =>
              onChange({ ...studio, description: e.target.value })
            }
          />
        </div>
      </div>

      {/* Feature Cards (A / B / C + Add) */}
      <div className="overflow-hidden rounded-2xl border border-[#dce6f2] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-[#e8eff7] bg-[#f9fbfe] px-4 py-3">
          <p className="font-mono text-[11px] font-bold tracking-wider text-[#3569a6] uppercase">
            Feature Cards (A / B / C)
          </p>
          <button
            type="button"
            onClick={openAddCardModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#082644] via-[#0f3d6b] to-[#276096] px-3 py-1.5 text-xs font-semibold text-white shadow-[0_6px_14px_rgba(15,61,107,0.22)] transition hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Card
          </button>
        </div>

        <div className="divide-y divide-[#edf2f8]">
          {studio.items.map((item, idx) => (
            <div
              key={`${item.key}-${idx}`}
              className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0f3d6b] text-xs font-bold text-white">
                  {item.key}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#10243d]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64758a]">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditCardModal(idx)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#dce6f2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#f4f8fd]"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCard(idx)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Feature Card Modal */}
      {cardModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-[0_24px_60px_rgba(16,36,61,0.25)]">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-lg font-bold text-[#10243d]">
                {editingCardIdx === null
                  ? "Add Feature Card"
                  : "Edit Feature Card"}
              </h4>
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-[#4b637e] hover:bg-[#eef4fc]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-1">
                  <label className={LABEL_CLASS}>Badge</label>
                  <input
                    className={INPUT_CLASS}
                    maxLength={2}
                    value={cardDraft.key}
                    onChange={(e) =>
                      setCardDraft((prev) => ({
                        ...prev,
                        key: e.target.value.toUpperCase(),
                      }))
                    }
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className={LABEL_CLASS}>Title</label>
                  <input
                    className={INPUT_CLASS}
                    value={cardDraft.title}
                    onChange={(e) =>
                      setCardDraft((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Description</label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={cardDraft.description}
                  onChange={(e) =>
                    setCardDraft((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#e6eef7] pt-4">
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#c6d8ec] bg-white px-5 py-2 text-sm font-semibold text-[#10243d] hover:bg-[#eef4fc]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCardModal}
                className="cursor-pointer rounded-full bg-gradient-to-r from-[#082644] via-[#0f3d6b] to-[#276096] px-6 py-2 text-sm font-semibold text-white hover:brightness-110"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Studio Modal */}
      {studioModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-studio-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4 backdrop-blur-[2px]"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-[0_24px_60px_rgba(16,36,61,0.25)]">
            <div className="flex items-center justify-between gap-3">
              <h4
                id="edit-studio-title"
                className="text-xl font-bold text-[#10243d]"
              >
                Edit Learning Studio
              </h4>
              <button
                type="button"
                onClick={handleStudioCancel}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-[#4b637e] hover:bg-[#eef4fc] hover:text-[#10243d]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Eyebrow</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.eyebrow}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, eyebrow: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Heading</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.heading}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, heading: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Studio Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={modalFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleModalFileChange}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => modalFileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#b9d0ea] bg-[#f4f8fd] px-3.5 py-2 text-xs font-semibold text-[#0f3d6b] hover:bg-[#e8f0fa] disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Choose File"}
                  </button>

                  <div className="group relative inline-flex h-12 w-20 overflow-hidden rounded-xl border border-[#dce6f2] bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      ref={modalImgRef}
                      src={draftPreviewUrl}
                      alt="Studio modal thumbnail"
                      onError={(e) => {
                        if (!e.currentTarget.dataset.fb) {
                          e.currentTarget.dataset.fb = "1";
                          e.currentTarget.src =
                            DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl;
                        }
                      }}
                      className="h-full w-full object-cover"
                    />
                    <LightboxOverlayButton
                      label="View studio image full screen"
                      onClick={() =>
                        setLightbox({
                          src: modalImgRef.current?.currentSrc || draftPreviewUrl,
                          alt: "Studio modal thumbnail",
                        })
                      }
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, imageUrl: "" }))
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Description</label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#e6eef7] pt-4">
              <button
                type="button"
                onClick={handleStudioCancel}
                className="cursor-pointer rounded-full border border-[#c6d8ec] bg-white px-5 py-2 text-sm font-semibold text-[#10243d] hover:bg-[#eef4fc]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStudioDone}
                className="cursor-pointer rounded-full bg-gradient-to-r from-[#082644] via-[#0f3d6b] to-[#276096] px-6 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(15,61,107,0.28)] hover:brightness-110"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <ImageLightboxModal
        src={lightbox?.src ?? null}
        alt={lightbox?.alt ?? ""}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}