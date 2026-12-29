"use client";

import React, { useEffect, useRef, useState } from "react";
import { Maximize2, Pencil, Trash2, Upload, X } from "lucide-react";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  type EnrollmentsPageContent,
} from "../studio.types";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  normalizeStudioImageUrl,
} from "../../../../../lib/enrollmentsContent.shared";

export type StudioNotifyType = "success" | "error" | "warning" | "info";

function cloneHero(hero: EnrollmentsPageContent["hero"]): EnrollmentsPageContent["hero"] {
  return { ...hero };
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

export function HeroSection({
  hero,
  onChange,
  onNotify,
}: {
  hero: EnrollmentsPageContent["hero"];
  onChange: (next: EnrollmentsPageContent["hero"]) => void;
  onNotify?: (type: StudioNotifyType, title: string, message: string) => void;
}) {
  const inlineFileInputRef = useRef<HTMLInputElement | null>(null);
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);
  const cardImgRef = useRef<HTMLImageElement | null>(null);
  const draftImgRef = useRef<HTMLImageElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<EnrollmentsPageContent["hero"]>(() =>
    cloneHero(hero)
  );
  const [uploadingInline, setUploadingInline] = useState(false);
  const [uploadingModal, setUploadingModal] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(
    null
  );

  function openModal() {
    setDraft(cloneHero(hero));
    setModalOpen(true);
  }

  function handleCancel() {
    setDraft(cloneHero(hero));
    setModalOpen(false);
  }

  function handleDone() {
    onChange(cloneHero(draft));
    setModalOpen(false);
    onNotify?.(
      "info",
      "Hero Updated",
      "Draft changes applied. Click Publish All to save to MongoDB."
    );
  }

  async function uploadHeroImage(file: File, target: "inline" | "modal") {
    if (target === "inline") setUploadingInline(true);
    else setUploadingModal(true);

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
        throw new Error(json?.message || "Upload endpoint did not return a URL.");
      }

      const nextUrl = String(uploadedUrl);
      if (target === "inline") {
        onChange({ ...hero, imageUrl: nextUrl });
        onNotify?.(
          "success",
          "Image Uploaded",
          "Hero image updated. Click Publish All to save to MongoDB."
        );
      } else {
        setDraft((prev) => ({ ...prev, imageUrl: nextUrl }));
        onNotify?.(
          "success",
          "Image Uploaded",
          "Hero image updated in modal. Click Done, then Publish All."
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
      if (target === "inline") setUploadingInline(false);
      else setUploadingModal(false);
    }
  }

  async function handleInlineFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await uploadHeroImage(file, "inline");
  }

  async function handleModalFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    await uploadHeroImage(file, "modal");
  }

  const cardPreviewUrl = normalizeStudioImageUrl(
    hero.imageUrl,
    DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl
  );
  const draftPreviewUrl = normalizeStudioImageUrl(
    draft.imageUrl,
    DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl
  );

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#10243d]">Hero Section</h3>
          <p className="text-xs text-[#64758a]">
            Edit fields directly or use Reset, then click Publish All.
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#dce6f2] bg-[#f9fbfe] px-2.5 py-1 text-xs font-medium text-[#4b637e] hover:bg-[#eef4fc]"
        >
          <Pencil className="h-3 w-3" />
          Edit
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Badge</label>
          <input className={INPUT_CLASS} value={hero.badge} readOnly />
        </div>
        <div>
          <label className={LABEL_CLASS}>Headline Prefix</label>
          <input className={INPUT_CLASS} value={hero.headlinePrefix} readOnly />
        </div>
        <div>
          <label className={LABEL_CLASS}>Italic Highlight</label>
          <input
            className={INPUT_CLASS}
            value={hero.headlineHighlight}
            readOnly
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Headline Suffix</label>
          <input className={INPUT_CLASS} value={hero.headlineSuffix} readOnly />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Hero Image</label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={inlineFileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleInlineFileChange}
          />
          <button
            type="button"
            disabled={uploadingInline}
            onClick={() => inlineFileInputRef.current?.click()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#e8f0fa] disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploadingInline ? "Uploading..." : "Choose File"}
          </button>

          <div className="group relative inline-flex h-12 w-20 overflow-hidden rounded-lg border border-[#dce6f2] bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={cardImgRef}
              src={cardPreviewUrl}
              alt="Hero thumbnail"
              onError={(e) => {
                if (!e.currentTarget.dataset.fb) {
                  e.currentTarget.dataset.fb = "1";
                  e.currentTarget.src =
                    DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl;
                }
              }}
              className="h-full w-full object-cover"
            />
            <LightboxOverlayButton
              label="View hero image full screen"
              onClick={() =>
                setLightbox({
                  src: cardImgRef.current?.currentSrc || cardPreviewUrl,
                  alt: "Hero thumbnail",
                })
              }
            />
          </div>

          <button
            type="button"
            onClick={() => {
              onChange({ ...hero, imageUrl: "" });
              onNotify?.("info", "Image Cleared", "Removed hero image from draft.");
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
          value={hero.description}
          readOnly
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={LABEL_CLASS}>Primary CTA Label</label>
          <input
            className={INPUT_CLASS}
            value={hero.primaryCtaLabel}
            readOnly
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Secondary CTA Label</label>
          <input
            className={INPUT_CLASS}
            value={hero.secondaryCtaLabel}
            readOnly
          />
        </div>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-hero-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4 backdrop-blur-[2px]"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-[0_24px_60px_rgba(16,36,61,0.25)]">
            <div className="flex items-center justify-between gap-3">
              <h4
                id="edit-hero-title"
                className="text-xl font-bold text-[#10243d]"
              >
                Edit Hero
              </h4>
              <button
                type="button"
                onClick={handleCancel}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-[#4b637e] hover:bg-[#eef4fc] hover:text-[#10243d]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Badge</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.badge}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, badge: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Headline Prefix</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.headlinePrefix}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        headlinePrefix: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Italic Highlight</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.headlineHighlight}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        headlineHighlight: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Headline Suffix</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.headlineSuffix}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        headlineSuffix: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Hero Image</label>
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
                    disabled={uploadingModal}
                    onClick={() => modalFileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#e8f0fa] disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingModal ? "Uploading..." : "Choose File"}
                  </button>

                  <div className="group relative inline-flex h-12 w-20 overflow-hidden rounded-xl border border-[#dce6f2] bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      ref={draftImgRef}
                      src={draftPreviewUrl}
                      alt="Hero modal thumbnail"
                      onError={(e) => {
                        if (!e.currentTarget.dataset.fb) {
                          e.currentTarget.dataset.fb = "1";
                          e.currentTarget.src =
                            DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl;
                        }
                      }}
                      className="h-full w-full object-cover"
                    />
                    <LightboxOverlayButton
                      label="View hero image full screen"
                      onClick={() =>
                        setLightbox({
                          src: draftImgRef.current?.currentSrc || draftPreviewUrl,
                          alt: "Hero modal thumbnail",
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

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Primary CTA Label</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.primaryCtaLabel}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        primaryCtaLabel: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Secondary CTA Label</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.secondaryCtaLabel}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        secondaryCtaLabel: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#e6eef7] pt-4">
              <button
                type="button"
                onClick={handleCancel}
                className="cursor-pointer rounded-full border border-[#c6d8ec] bg-white px-5 py-2 text-sm font-semibold text-[#10243d] hover:bg-[#eef4fc]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDone}
                className="cursor-pointer rounded-full bg-[#10243d] px-6 py-2 text-sm font-semibold text-white hover:bg-[#19365a]"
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