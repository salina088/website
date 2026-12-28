"use client";

import React, { useRef, useState } from "react";
import { Pencil, Trash2, Upload, X } from "lucide-react";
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

export function HeroSection({
  hero,
  onChange,
  onNotify,
}: {
  hero: EnrollmentsPageContent["hero"];
  onChange: (next: EnrollmentsPageContent["hero"]) => void;
  onNotify?: (type: StudioNotifyType, title: string, message: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<EnrollmentsPageContent["hero"]>(() =>
    cloneHero(hero)
  );
  const [uploading, setUploading] = useState(false);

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

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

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
        throw new Error(json?.message || "Upload endpoint did not return a URL.");
      }

      setDraft((prev) => ({ ...prev, imageUrl: String(uploadedUrl) }));
      onNotify?.(
        "success",
        "Image Uploaded",
        "Hero image updated in modal. Click Done, then Publish All."
      );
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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cardPreviewUrl}
            alt="Hero thumbnail"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl;
            }}
            className="h-12 w-20 rounded-lg border border-[#dce6f2] object-cover"
          />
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
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#e8f0fa] disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading..." : "Choose File"}
                  </button>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={draftPreviewUrl}
                    alt="Hero modal thumbnail"
                    onError={(e) => {
                      e.currentTarget.src =
                        DEFAULT_ENROLLMENTS_CONTENT.hero.imageUrl;
                    }}
                    className="h-12 w-20 rounded-xl border border-[#dce6f2] object-cover"
                  />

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
    </div>
  );
}