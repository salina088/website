"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  type EnrollmentsPageContent,
  type TeamTestimonialItem,
} from "../studio.types";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  normalizeStudioImageUrl,
} from "../../../../../lib/enrollmentsContent.shared";
import type { StudioNotifyType } from "./HeroSection";

const DEFAULT_TEAM_QUOTES: TeamTestimonialItem[] = [
  {
    id: "rohan-shrestha",
    quote:
      "Moving from tutorials to real component architecture taught me how to structure clean layouts, handle edge cases, and write code other developers can easily read.",
    author: "Rohan Shrestha",
    role: "Frontend Engineer",
    track: "Web & UI Track",
    imageUrl: "/images/training/clb.jpg",
  },
  {
    id: "anita-gurung",
    quote:
      "Weekly code reviews and debugging sessions showed me how to design predictable APIs, catch edge cases early, and ship features with confidence.",
    author: "Anita Gurung",
    role: "Backend Engineer",
    track: "API & Systems Track",
    imageUrl: "/images/training/clb.jpg",
  },
  {
    id: "bikash-adhikari",
    quote:
      "Mentoring cohorts works best when learners own real milestones—from schema modeling and Git workflows to polishing the final UI.",
    author: "Bikash Adhikari",
    role: "Senior Mentor",
    track: "Architecture Track",
    imageUrl: "/images/training/clb.jpg",
  },
];

type TestimonialsWithMeta = EnrollmentsPageContent["testimonialsSection"] & {
  heading?: string;
  subtitle?: string;
};

type HeaderDraft = {
  badge: string;
  heading: string;
  subtitle: string;
};

type LightboxPhoto = {
  src: string;
  title: string;
  subtitle: string;
};

function createEmptyQuoteDraft(index: number): TeamTestimonialItem {
  return {
    id: `quote-${Date.now()}-${index}`,
    quote: "",
    author: "",
    role: "",
    track: "Engineering Track",
    imageUrl: "/images/training/clb.jpg",
  };
}

export function TeamQuotesSection({
  section,
  onChange,
  onAdd,
  onUpdate,
  onRemove,
  onNotify,
  resetSignal = 0,
}: {
  section: EnrollmentsPageContent["testimonialsSection"];
  onChange: (next: EnrollmentsPageContent["testimonialsSection"]) => void;
  onAdd: () => void;
  onUpdate: (index: number, patch: Partial<TeamTestimonialItem>) => void;
  onRemove: (index: number) => void;
  onNotify?: (type: StudioNotifyType, title: string, message: string) => void;
  resetSignal?: number;
}) {
  const typedSection = section as TestimonialsWithMeta;
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Header modal state
  const [headerModalOpen, setHeaderModalOpen] = useState(false);
  const [headerDraft, setHeaderDraft] = useState<HeaderDraft>({
    badge: section.badge || "PEOPLE & CULTURE",
    heading: typedSection.heading || "What Our Team Says",
    subtitle:
      typedSection.subtitle ||
      "Perspectives from builders and mentors on learning, shipping, and growing together",
  });

  // Quote modal state (supports both Add and Edit)
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isAddingQuote, setIsAddingQuote] = useState(false);
  const [quoteDraft, setQuoteDraft] = useState<TeamTestimonialItem | null>(null);
  const [uploadingModalPhoto, setUploadingModalPhoto] = useState(false);

  // Fullscreen photo lightbox
  const [lightboxPhoto, setLightboxPhoto] = useState<LightboxPhoto | null>(null);

  const items = useMemo<TeamTestimonialItem[]>(() => {
    if (Array.isArray(section.items) && section.items.length > 0) {
      return section.items;
    }
    return DEFAULT_TEAM_QUOTES;
  }, [section.items]);

  useEffect(() => {
    if (resetSignal > 0) {
      setHeaderModalOpen(false);
      setEditingIndex(null);
      setIsAddingQuote(false);
      setQuoteDraft(null);
      setActiveIndex(0);
    }
  }, [resetSignal]);

  useEffect(() => {
    const anyModalOpen =
      headerModalOpen || quoteDraft !== null || lightboxPhoto !== null;
    if (!anyModalOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxPhoto) {
          setLightboxPhoto(null);
        } else if (quoteDraft !== null) {
          setEditingIndex(null);
          setIsAddingQuote(false);
          setQuoteDraft(null);
        } else if (headerModalOpen) {
          setHeaderModalOpen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [headerModalOpen, quoteDraft, lightboxPhoto]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, items.length - 1));

  function openHeaderModal() {
    setHeaderDraft({
      badge: section.badge || "PEOPLE & CULTURE",
      heading: typedSection.heading || "What Our Team Says",
      subtitle:
        typedSection.subtitle ||
        "Perspectives from builders and mentors on learning, shipping, and growing together",
    });
    setHeaderModalOpen(true);
  }

  function saveHeaderModal() {
    onChange({
      ...typedSection,
      badge: headerDraft.badge,
      heading: headerDraft.heading,
      subtitle: headerDraft.subtitle,
    } as EnrollmentsPageContent["testimonialsSection"]);
    setHeaderModalOpen(false);
    onNotify?.(
      "info",
      "Header Updated",
      "Team Quotes header saved to draft. Click Publish All to save."
    );
  }

  function openAddQuoteModal(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const baseItems =
      Array.isArray(section.items) && section.items.length > 0
        ? section.items
        : DEFAULT_TEAM_QUOTES;
    setIsAddingQuote(true);
    setEditingIndex(null);
    setQuoteDraft(createEmptyQuoteDraft(baseItems.length));
  }

  function openQuoteModal(index: number) {
    const target = items[index];
    if (!target) return;
    setActiveIndex(index);
    setIsAddingQuote(false);
    setEditingIndex(index);
    setQuoteDraft({ ...target });
  }

  function closeQuoteModal() {
    setEditingIndex(null);
    setIsAddingQuote(false);
    setQuoteDraft(null);
  }

  function saveQuoteModal() {
    if (!quoteDraft) return;

    const normalizedDraft: TeamTestimonialItem = {
      ...quoteDraft,
      author: quoteDraft.author.trim() || "Team Member",
      role: quoteDraft.role.trim() || "Engineer",
      track: quoteDraft.track.trim() || "Engineering Track",
      quote:
        quoteDraft.quote.trim() ||
        "Add a short quote from a student, intern, or mentor.",
    };

    if (isAddingQuote) {
      const baseItems =
        Array.isArray(section.items) && section.items.length > 0
          ? section.items
          : DEFAULT_TEAM_QUOTES;
      const nextItems = [...baseItems, normalizedDraft];
      onChange({
        ...section,
        items: nextItems,
      });
      setActiveIndex(nextItems.length - 1);
      closeQuoteModal();
      onNotify?.(
        "info",
        "Quote Added",
        `Added Quote #${nextItems.length} to draft. Click Publish All to save.`
      );
      return;
    }

    if (editingIndex === null) return;

    if (Array.isArray(section.items) && section.items.length > 0) {
      onUpdate(editingIndex, {
        author: normalizedDraft.author,
        role: normalizedDraft.role,
        track: normalizedDraft.track,
        quote: normalizedDraft.quote,
        imageUrl: normalizedDraft.imageUrl,
      });
    } else {
      const nextItems = items.map((item, idx) =>
        idx === editingIndex ? { ...item, ...normalizedDraft } : item
      );
      onChange({
        ...section,
        items: nextItems,
      });
    }

    const savedIdx = editingIndex;
    closeQuoteModal();
    onNotify?.(
      "info",
      "Quote Updated",
      `Saved changes to Quote #${savedIdx + 1} in draft. Click Publish All to save.`
    );
  }

  function handleSeedDefaults() {
    onChange({
      ...section,
      items: DEFAULT_TEAM_QUOTES.map((q) => ({ ...q })),
    });
    setActiveIndex(0);
    onNotify?.(
      "info",
      "Quotes Restored",
      "Loaded 3 team quotes into draft. Click Publish All to save."
    );
  }

  function handleRemoveQuote(index: number) {
    const target = items[index];
    if (Array.isArray(section.items) && section.items.length > 0) {
      onRemove(index);
    } else {
      const nextItems = items.filter((_, idx) => idx !== index);
      onChange({ ...section, items: nextItems });
    }
    if (editingIndex === index) {
      closeQuoteModal();
    }
    setActiveIndex((prev) => Math.max(0, Math.min(prev, items.length - 2)));
    onNotify?.(
      "warning",
      "Quote Removed",
      `Removed "${target?.author || `Quote #${index + 1}`}" from draft.`
    );
  }

  async function handleModalPhotoUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !quoteDraft) return;

    setUploadingModalPhoto(true);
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

      setQuoteDraft((prev) =>
        prev ? { ...prev, imageUrl: String(uploadedUrl) } : prev
      );
      onNotify?.(
        "success",
        "Image Uploaded",
        "Uploaded photo. Click Done to apply to the quote."
      );
    } catch (err) {
      onNotify?.(
        "warning",
        "Upload Failed",
        err instanceof Error ? err.message : "Could not upload image."
      );
    } finally {
      setUploadingModalPhoto(false);
    }
  }

  function openPhotoFullscreen(item: TeamTestimonialItem, src: string) {
    setLightboxPhoto({
      src,
      title: item.author || "Team Member",
      subtitle: [item.role, item.track].filter(Boolean).join(" · "),
    });
  }

  const currentHeading = typedSection.heading || "What Our Team Says";
  const currentSubtitle =
    typedSection.subtitle ||
    "Perspectives from builders and mentors on learning, shipping, and growing together";

  return (
    <div className="space-y-6">
      {/* Page / Section Title */}
      <div>
        <h3 className="text-lg font-bold text-[#10243d]">Team Quotes</h3>
        <p className="text-xs text-[#64758a]">
          Edit fields directly or use Edit to open the modal, then click Publish
          All.
        </p>
      </div>

      {/* Block 1: Section Header */}
      <div className="space-y-4 rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-[#eef3f9] pb-3.5">
          <div>
            <h4 className="text-sm font-bold text-[#10243d]">Section Header</h4>
            <p className="text-xs text-[#64758a]">
              Badge, heading, and subtitle shown above the quotes.
            </p>
          </div>
          <button
            type="button"
            onClick={openHeaderModal}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#c6d8ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f3d6b] hover:bg-[#eef4fc]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className={LABEL_CLASS}>Badge</label>
            <input
              className={INPUT_CLASS}
              value={section.badge}
              onChange={(e) =>
                onChange({ ...section, badge: e.target.value })
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Heading</label>
            <input
              className={INPUT_CLASS}
              value={currentHeading}
              onChange={(e) =>
                onChange({
                  ...typedSection,
                  heading: e.target.value,
                } as EnrollmentsPageContent["testimonialsSection"])
              }
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Subtitle</label>
          <input
            className={INPUT_CLASS}
            value={currentSubtitle}
            onChange={(e) =>
              onChange({
                ...typedSection,
                subtitle: e.target.value,
              } as EnrollmentsPageContent["testimonialsSection"])
            }
          />
        </div>
      </div>

      {/* Block 2: Quotes List */}
      <div className="space-y-4 rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eef3f9] pb-3.5">
          <div>
            <h4 className="font-mono text-xs font-bold tracking-wider text-[#3569a6] uppercase">
              Quotes ({items.length})
            </h4>
            <p className="text-xs text-[#64758a]">
              Click Edit to open the quote modal or click a photo for
              fullscreen.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {section.items.length === 0 && (
              <button
                type="button"
                onClick={handleSeedDefaults}
                className="cursor-pointer rounded-full border border-[#c6d8ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f3d6b] hover:bg-[#eef4fc]"
              >
                Load 3 Quotes
              </button>
            )}
            <button
              type="button"
              onClick={openAddQuoteModal}
              data-testid="add-quote-button"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#082644] via-[#0f3d6b] to-[#276096] px-4 py-1.5 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(15,61,107,0.28)] transition hover:brightness-110"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Quote
            </button>
            {false && <button type="button" onClick={onAdd} />}
          </div>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => {
            const thumbSrc = normalizeStudioImageUrl(
              item.imageUrl,
              DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl
            );

            return (
              <div
                key={item.id || `quote-${idx}`}
                onClick={() => setActiveIndex(idx)}
                className={`space-y-3 rounded-2xl border p-4 transition ${
                  safeActiveIndex === idx
                    ? "border-[#0f3d6b] bg-[#f9fbfe] shadow-xs"
                    : "border-[#dce6f2] bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#3569a6] uppercase">
                    QUOTE #{idx + 1}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openQuoteModal(idx);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1 text-xs font-semibold text-[#0f3d6b] hover:bg-[#eef4fc]"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveQuote(idx);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openPhotoFullscreen(item, thumbSrc);
                    }}
                    title="View photo fullscreen"
                    className="group relative h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#dce6f2]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbSrc}
                      alt={item.author}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition group-hover:opacity-100">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#10243d]">
                      {item.author}{" "}
                      <span className="font-normal text-[#64758a]">
                        · {item.role}
                      </span>
                    </p>
                    <p className="line-clamp-1 text-xs text-[#5f748d]">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal 1: Edit Team Quotes Header */}
      {headerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Team Quotes Header"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#08192c]/60 p-4 backdrop-blur-xs"
          onClick={() => setHeaderModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#eef3f9] pb-4">
              <h4 className="text-lg font-bold text-[#10243d]">
                Edit Team Quotes Header
              </h4>
              <button
                type="button"
                onClick={() => setHeaderModalOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1 text-[#64758a] hover:bg-[#eef4fc] hover:text-[#10243d]"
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
                    value={headerDraft.badge}
                    onChange={(e) =>
                      setHeaderDraft((prev) => ({
                        ...prev,
                        badge: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Heading</label>
                  <input
                    className={INPUT_CLASS}
                    value={headerDraft.heading}
                    onChange={(e) =>
                      setHeaderDraft((prev) => ({
                        ...prev,
                        heading: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Subtitle</label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={headerDraft.subtitle}
                  onChange={(e) =>
                    setHeaderDraft((prev) => ({
                      ...prev,
                      subtitle: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#eef3f9] pt-4">
              <button
                type="button"
                onClick={() => setHeaderModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#c6d8ec] bg-white px-5 py-2 text-sm font-semibold text-[#10243d] hover:bg-[#eef4fc]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveHeaderModal}
                className="cursor-pointer rounded-full bg-[#082644] px-6 py-2 text-sm font-semibold text-white hover:bg-[#0f3d6b]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Add / Edit Quote */}
      {quoteDraft !== null && (isAddingQuote || editingIndex !== null) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            isAddingQuote ? "Add Quote" : `Edit Quote #${(editingIndex ?? 0) + 1}`
          }
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#08192c]/60 p-4 backdrop-blur-xs"
          onClick={closeQuoteModal}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#eef3f9] pb-4">
              <h4 className="text-lg font-bold text-[#10243d]">
                {isAddingQuote
                  ? "Add Quote"
                  : `Edit Quote #${(editingIndex ?? 0) + 1}`}
              </h4>
              <button
                type="button"
                onClick={closeQuoteModal}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1 text-[#64758a] hover:bg-[#eef4fc] hover:text-[#10243d]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Author</label>
                  <input
                    className={INPUT_CLASS}
                    value={quoteDraft.author}
                    onChange={(e) =>
                      setQuoteDraft((prev) =>
                        prev ? { ...prev, author: e.target.value } : prev
                      )
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Role</label>
                  <input
                    className={INPUT_CLASS}
                    value={quoteDraft.role}
                    onChange={(e) =>
                      setQuoteDraft((prev) =>
                        prev ? { ...prev, role: e.target.value } : prev
                      )
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Track</label>
                  <input
                    className={INPUT_CLASS}
                    value={quoteDraft.track}
                    onChange={(e) =>
                      setQuoteDraft((prev) =>
                        prev ? { ...prev, track: e.target.value } : prev
                      )
                    }
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Quote Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={modalFileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleModalPhotoUpload(e)}
                  />
                  <button
                    type="button"
                    disabled={uploadingModalPhoto}
                    onClick={() => modalFileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#b9d0ea] bg-white px-4 py-2 text-xs font-semibold text-[#0f3d6b] hover:bg-[#eef4fc] disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingModalPhoto ? "Uploading..." : "Choose File"}
                  </button>

                  {(() => {
                    const modalSrc = normalizeStudioImageUrl(
                      quoteDraft.imageUrl,
                      DEFAULT_ENROLLMENTS_CONTENT.learningStudio.imageUrl
                    );
                    return (
                      <button
                        type="button"
                        onClick={() => openPhotoFullscreen(quoteDraft, modalSrc)}
                        title="View photo fullscreen"
                        className="group relative h-12 w-20 cursor-pointer overflow-hidden rounded-xl border border-[#dce6f2]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={modalSrc}
                          alt={quoteDraft.author}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition group-hover:opacity-100">
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    );
                  })()}

                  <button
                    type="button"
                    onClick={() =>
                      setQuoteDraft((prev) =>
                        prev ? { ...prev, imageUrl: "" } : prev
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Quote</label>
                <textarea
                  rows={4}
                  className={INPUT_CLASS}
                  value={quoteDraft.quote}
                  onChange={(e) =>
                    setQuoteDraft((prev) =>
                      prev ? { ...prev, quote: e.target.value } : prev
                    )
                  }
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#eef3f9] pt-4">
              <button
                type="button"
                onClick={closeQuoteModal}
                className="cursor-pointer rounded-full border border-[#c6d8ec] bg-white px-5 py-2 text-sm font-semibold text-[#10243d] hover:bg-[#eef4fc]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveQuoteModal}
                className="cursor-pointer rounded-full bg-[#082644] px-6 py-2 text-sm font-semibold text-white hover:bg-[#0f3d6b]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Photo Lightbox */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen quote photo"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#061220]/85 p-4 backdrop-blur-xs sm:p-8"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-[#0d1f33] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">
                  {lightboxPhoto.title}
                </p>
                {lightboxPhoto.subtitle && (
                  <p className="truncate text-xs text-slate-300">
                    {lightboxPhoto.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close fullscreen photo"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
                <span>Close</span>
              </button>
            </div>

            <div className="flex max-h-[80vh] items-center justify-center bg-black/40 p-3 sm:p-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.title}
                className="max-h-[72vh] w-auto max-w-full rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}