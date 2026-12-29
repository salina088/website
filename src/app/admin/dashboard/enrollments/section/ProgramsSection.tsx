"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  INPUT_CLASS,
  LABEL_CLASS,
  type EnrollmentsPageContent,
  type TrainingProgramItem,
} from "../studio.types";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  normalizeStudioImageUrl,
} from "../../../../../lib/enrollmentsContent.shared";
import type { StudioNotifyType } from "./HeroSection";

type ProgramsSectionData = EnrollmentsPageContent["programsSection"] & {
  headingPrefix?: string;
  headingHighlight?: string;
  headingSuffix?: string;
  subtitle?: string;
  description?: string;
};

type HeaderDraft = {
  badge: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix: string;
  description: string;
};

type CourseModalState =
  | { mode: "add"; draft: TrainingProgramItem }
  | { mode: "edit"; index: number; draft: TrainingProgramItem }
  | null;

type LightboxState = {
  src: string;
  title: string;
  subtitle: string;
} | null;

function createCourseDraft(index: number): TrainingProgramItem {
  return {
    id: `program-${Date.now()}-${index}`,
    title: `New Program ${index + 1}`,
    subtitle: "Hands-on training track",
    description: "Practical curriculum with mentor reviews and projects.",
    level: "beginner",
    duration: "4 weeks",
    studentsLabel: "0+ students",
    ratingLabel: "5.0 rating",
    imageUrl: "/images/training/fullstack.jpg",
    ctaLabel: "Enroll Now",
  };
}

export function ProgramsSection({
  section,
  onChange,
  onUpdate,
  onRemove,
  onNotify,
  resetSignal = 0,
}: {
  section: EnrollmentsPageContent["programsSection"];
  onChange: (next: EnrollmentsPageContent["programsSection"]) => void;
  onAdd?: () => void;
  onUpdate: (index: number, patch: Partial<TrainingProgramItem>) => void;
  onRemove: (index: number) => void;
  onNotify?: (type: StudioNotifyType, title: string, message: string) => void;
  resetSignal?: number;
}) {
  const typedSection = section as ProgramsSectionData;
  const programs = Array.isArray(section.programs) ? section.programs : [];

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [headerModalOpen, setHeaderModalOpen] = useState(false);
  const [headerDraft, setHeaderDraft] = useState<HeaderDraft>({
    badge: section.badge || "OUR PROGRAMS",
    headingPrefix: typedSection.headingPrefix || "Comprehensive",
    headingHighlight: typedSection.headingHighlight || "Training",
    headingSuffix: typedSection.headingSuffix || "Programs",
    description:
      typedSection.description ||
      typedSection.subtitle ||
      "Industry-aligned courses designed to make you job-ready",
  });

  const [courseModal, setCourseModal] = useState<CourseModalState>(null);
  const [lightbox, setLightbox] = useState<LightboxState>(null);

  useEffect(() => {
    if (resetSignal > 0) {
      setHeaderModalOpen(false);
      setCourseModal(null);
      setLightbox(null);
    }
  }, [resetSignal]);

  useEffect(() => {
    if (!headerModalOpen && !courseModal && !lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightbox) setLightbox(null);
        else if (courseModal) setCourseModal(null);
        else if (headerModalOpen) setHeaderModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [headerModalOpen, courseModal, lightbox]);

  function openHeaderModal() {
    setHeaderDraft({
      badge: section.badge || "OUR PROGRAMS",
      headingPrefix: typedSection.headingPrefix || "Comprehensive",
      headingHighlight: typedSection.headingHighlight || "Training",
      headingSuffix: typedSection.headingSuffix || "Programs",
      description:
        typedSection.description ||
        typedSection.subtitle ||
        "Industry-aligned courses designed to make you job-ready",
    });
    setHeaderModalOpen(true);
  }

  function saveHeaderModal() {
    onChange({
      ...typedSection,
      badge: headerDraft.badge,
      headingPrefix: headerDraft.headingPrefix,
      headingHighlight: headerDraft.headingHighlight,
      headingSuffix: headerDraft.headingSuffix,
      subtitle: headerDraft.description,
      description: headerDraft.description,
    } as EnrollmentsPageContent["programsSection"]);
    setHeaderModalOpen(false);
    onNotify?.(
      "info",
      "Header Updated",
      "Saved Programs header to draft. Click Publish All to go live."
    );
  }

  function openAddCourseModal() {
    setCourseModal({
      mode: "add",
      draft: createCourseDraft(programs.length),
    });
  }

  function openEditCourseModal(index: number) {
    const target = programs[index];
    if (!target) return;
    setCourseModal({
      mode: "edit",
      index,
      draft: { ...target },
    });
  }

  function saveCourseModal() {
    if (!courseModal) return;
    const cleaned: TrainingProgramItem = {
      ...courseModal.draft,
      title: courseModal.draft.title.trim() || "Untitled Program",
      subtitle: courseModal.draft.subtitle.trim() || "Training track",
      description: courseModal.draft.description.trim(),
      duration: courseModal.draft.duration.trim() || "4 weeks",
      studentsLabel: courseModal.draft.studentsLabel.trim() || "0+ students",
      ctaLabel: courseModal.draft.ctaLabel.trim() || "Enroll Now",
    };

    if (courseModal.mode === "add") {
      onChange({
        ...section,
        programs: [...programs, cleaned],
      });
      onNotify?.(
        "info",
        "Course Added",
        `Added "${cleaned.title}" to draft. Click Publish All to go live.`
      );
    } else {
      onUpdate(courseModal.index, cleaned);
      onNotify?.(
        "info",
        "Course Updated",
        `Updated "${cleaned.title}" in draft. Click Publish All to go live.`
      );
    }
    setCourseModal(null);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !courseModal) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const json = await res.json().catch(() => ({}));
      const url = json?.url || json?.secure_url || json?.data?.url;
      if (!res.ok || !url) {
        throw new Error(json?.message || "Upload failed.");
      }

      setCourseModal((prev) =>
        prev
          ? { ...prev, draft: { ...prev.draft, imageUrl: String(url) } }
          : prev
      );
      onNotify?.("success", "Image Uploaded", "Click Done to apply to course.");
    } catch (err) {
      onNotify?.(
        "warning",
        "Upload Failed",
        err instanceof Error ? err.message : "Could not upload image."
      );
    } finally {
      setUploadingImage(false);
    }
  }

  const headingPrefix = typedSection.headingPrefix || "Comprehensive";
  const headingHighlight = typedSection.headingHighlight || "Training";
  const headingSuffix = typedSection.headingSuffix || "Programs";
  const description =
    typedSection.description ||
    typedSection.subtitle ||
    "Industry-aligned courses designed to make you job-ready";

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-bold text-[#10243d]">
          Training Programs ({programs.length})
        </h3>
        <p className="text-xs text-[#64758a]">
          Click any image to view full screen. Edit or delete rows, then publish.
        </p>
      </div>

      {/* Section Heading Card */}
      <div className="space-y-3.5 rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
            Section Heading
          </span>
          <button
            type="button"
            onClick={openHeaderModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#c6d8ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#0f3d6b] hover:bg-[#eef4fc]"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
        </div>

        <div>
          <label className={LABEL_CLASS}>Section Badge</label>
          <input
            className={INPUT_CLASS}
            value={section.badge}
            onChange={(e) => onChange({ ...section, badge: e.target.value })}
          />
        </div>

        <div className="grid gap-3 rounded-2xl border border-[#e7eff8] bg-[#f9fbfe] p-3 sm:grid-cols-3">
          <div>
            <label className={LABEL_CLASS}>Headline Prefix</label>
            <input
              className={INPUT_CLASS}
              value={headingPrefix}
              onChange={(e) =>
                onChange({
                  ...typedSection,
                  headingPrefix: e.target.value,
                } as EnrollmentsPageContent["programsSection"])
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Italic Highlight</label>
            <input
              className={INPUT_CLASS}
              value={headingHighlight}
              onChange={(e) =>
                onChange({
                  ...typedSection,
                  headingHighlight: e.target.value,
                } as EnrollmentsPageContent["programsSection"])
              }
            />
          </div>
          <div>
            <label className={LABEL_CLASS}>Headline Suffix</label>
            <input
              className={INPUT_CLASS}
              value={headingSuffix}
              onChange={(e) =>
                onChange({
                  ...typedSection,
                  headingSuffix: e.target.value,
                } as EnrollmentsPageContent["programsSection"])
              }
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS}>Description</label>
          <input
            className={INPUT_CLASS}
            value={description}
            onChange={(e) =>
              onChange({
                ...typedSection,
                subtitle: e.target.value,
                description: e.target.value,
              } as EnrollmentsPageContent["programsSection"])
            }
          />
        </div>
      </div>

      {/* Courses Section Card */}
      <div className="overflow-hidden rounded-2xl border border-[#dce6f2] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef3f9] bg-[#f9fbfe] px-4 py-3.5">
          <div>
            <h4 className="font-mono text-xs font-bold tracking-wider text-[#3569a6] uppercase">
              Courses ({programs.length})
            </h4>
            <p className="text-xs text-[#64758a]">
              Add, edit, or remove courses in this section.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddCourseModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#082644] via-[#0f3d6b] to-[#276096] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(15,61,107,0.28)] transition hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Course
          </button>
        </div>

        <div className="grid grid-cols-12 gap-2 border-b border-[#eef3f9] bg-[#f9fbfe] px-4 py-2.5 font-mono text-[11px] font-semibold tracking-wider text-[#64758a] uppercase">
          <div className="col-span-1">#</div>
          <div className="col-span-4">Course</div>
          <div className="col-span-2">Duration &amp; Level</div>
          <div className="col-span-2">Description</div>
          <div className="col-span-3 text-right">Actions</div>
        </div>

        <div className="divide-y divide-[#eef3f9]">
          {programs.map((course, idx) => {
            const imgSrc = normalizeStudioImageUrl(
              course.imageUrl,
              DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs[0]?.imageUrl ||
                "/images/training/fullstack.jpg"
            );

            return (
              <div
                key={course.id || `course-${idx}`}
                className="grid grid-cols-12 items-center gap-2 px-4 py-3.5 text-sm"
              >
                <div className="col-span-1 font-mono text-xs text-[#64758a]">
                  #{idx + 1}
                </div>

                <div className="col-span-4 flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox({
                        src: imgSrc,
                        title: course.title,
                        subtitle: course.subtitle,
                      })
                    }
                    className="group relative h-11 w-14 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-[#dce6f2]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      alt={course.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white opacity-0 transition group-hover:opacity-100">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#10243d]">
                      {course.title}
                    </p>
                    <p className="truncate text-xs text-[#64758a]">
                      {course.subtitle}
                    </p>
                  </div>
                </div>

                <div className="col-span-2 space-y-0.5 text-xs">
                  <span className="inline-block rounded border border-[#c6d8ec] bg-[#f4f8fd] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#3569a6] uppercase">
                    {course.level}
                  </span>
                  <p className="font-semibold text-[#10243d]">
                    {course.duration}
                  </p>
                  <p className="text-[#64758a]">{course.studentsLabel}</p>
                </div>

                <div className="col-span-2 line-clamp-2 text-xs text-[#5f748d]">
                  {course.description}
                </div>

                <div className="col-span-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => openEditCourseModal(idx)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0f3d6b] hover:bg-[#eef4fc]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(idx)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Header Edit Modal */}
      {headerModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#08192c]/60 p-4 backdrop-blur-xs"
          onClick={() => setHeaderModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#eef3f9] pb-4">
              <h4 className="text-lg font-bold text-[#10243d]">
                Edit Programs Header
              </h4>
              <button
                type="button"
                onClick={() => setHeaderModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-[#64758a] hover:bg-[#eef4fc]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className={LABEL_CLASS}>Badge</label>
                <input
                  className={INPUT_CLASS}
                  value={headerDraft.badge}
                  onChange={(e) =>
                    setHeaderDraft((p) => ({ ...p, badge: e.target.value }))
                  }
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLASS}>Headline Prefix</label>
                  <input
                    className={INPUT_CLASS}
                    value={headerDraft.headingPrefix}
                    onChange={(e) =>
                      setHeaderDraft((p) => ({
                        ...p,
                        headingPrefix: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Italic Highlight</label>
                  <input
                    className={INPUT_CLASS}
                    value={headerDraft.headingHighlight}
                    onChange={(e) =>
                      setHeaderDraft((p) => ({
                        ...p,
                        headingHighlight: e.target.value,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Headline Suffix</label>
                  <input
                    className={INPUT_CLASS}
                    value={headerDraft.headingSuffix}
                    onChange={(e) =>
                      setHeaderDraft((p) => ({
                        ...p,
                        headingSuffix: e.target.value,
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
                  value={headerDraft.description}
                  onChange={(e) =>
                    setHeaderDraft((p) => ({
                      ...p,
                      description: e.target.value,
                    }))
                  }
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-[#eef3f9] pt-4">
              <button
                type="button"
                onClick={() => setHeaderModalOpen(false)}
                className="cursor-pointer rounded-full border border-[#c6d8ec] bg-white px-5 py-2 text-sm font-semibold text-[#10243d]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveHeaderModal}
                className="cursor-pointer rounded-full bg-[#082644] px-6 py-2 text-sm font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Course Modal */}
      {courseModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#08192c]/60 p-4 backdrop-blur-xs"
          onClick={() => setCourseModal(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#eef3f9] pb-4">
              <h4 className="text-lg font-bold text-[#10243d]">
                {courseModal.mode === "add"
                  ? "Add Course"
                  : `Edit Course #${courseModal.index + 1}`}
              </h4>
              <button
                type="button"
                onClick={() => setCourseModal(null)}
                className="cursor-pointer rounded-lg p-1 text-[#64758a] hover:bg-[#eef4fc]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Title</label>
                  <input
                    className={INPUT_CLASS}
                    value={courseModal.draft.title}
                    onChange={(e) =>
                      setCourseModal((p) =>
                        p
                          ? { ...p, draft: { ...p.draft, title: e.target.value } }
                          : p
                      )
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Subtitle</label>
                  <input
                    className={INPUT_CLASS}
                    value={courseModal.draft.subtitle}
                    onChange={(e) =>
                      setCourseModal((p) =>
                        p
                          ? {
                              ...p,
                              draft: { ...p.draft, subtitle: e.target.value },
                            }
                          : p
                      )
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Duration</label>
                  <input
                    className={INPUT_CLASS}
                    value={courseModal.draft.duration}
                    onChange={(e) =>
                      setCourseModal((p) =>
                        p
                          ? {
                              ...p,
                              draft: { ...p.draft, duration: e.target.value },
                            }
                          : p
                      )
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Students Label</label>
                  <input
                    className={INPUT_CLASS}
                    value={courseModal.draft.studentsLabel}
                    onChange={(e) =>
                      setCourseModal((p) =>
                        p
                          ? {
                              ...p,
                              draft: {
                                ...p.draft,
                                studentsLabel: e.target.value,
                              },
                            }
                          : p
                      )
                    }
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Level</label>
                  <select
                    className={INPUT_CLASS}
                    value={courseModal.draft.level}
                    onChange={(e) =>
                      setCourseModal((p) =>
                        p
                          ? {
                              ...p,
                              draft: {
                                ...p.draft,
                                level: e.target
                                  .value as TrainingProgramItem["level"],
                              },
                            }
                          : p
                      )
                    }
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>CTA Label</label>
                  <input
                    className={INPUT_CLASS}
                    value={courseModal.draft.ctaLabel}
                    onChange={(e) =>
                      setCourseModal((p) =>
                        p
                          ? {
                              ...p,
                              draft: { ...p.draft, ctaLabel: e.target.value },
                            }
                          : p
                      )
                    }
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Course Image</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleImageUpload(e)}
                  />
                  <button
                    type="button"
                    disabled={uploadingImage}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#b9d0ea] bg-white px-4 py-2 text-xs font-semibold text-[#0f3d6b] hover:bg-[#eef4fc]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImage ? "Uploading..." : "Choose File"}
                  </button>

                  {courseModal.draft.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={normalizeStudioImageUrl(
                        courseModal.draft.imageUrl,
                        "/images/training/fullstack.jpg"
                      )}
                      alt={courseModal.draft.title}
                      className="h-11 w-16 rounded-lg border border-[#dce6f2] object-cover"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setCourseModal((p) =>
                        p ? { ...p, draft: { ...p.draft, imageUrl: "" } } : p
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
                <label className={LABEL_CLASS}>Description</label>
                <textarea
                  rows={3}
                  className={INPUT_CLASS}
                  value={courseModal.draft.description}
                  onChange={(e) =>
                    setCourseModal((p) =>
                      p
                        ? {
                            ...p,
                            draft: { ...p.draft, description: e.target.value },
                          }
                        : p
                    )
                  }
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5 border-t border-[#eef3f9] pt-4">
              <button
                type="button"
                onClick={() => setCourseModal(null)}
                className="cursor-pointer rounded-full border border-[#c6d8ec] bg-white px-5 py-2 text-sm font-semibold text-[#10243d]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveCourseModal}
                className="cursor-pointer rounded-full bg-[#082644] px-6 py-2 text-sm font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#061220]/85 p-4 backdrop-blur-xs"
          onClick={() => setLightbox(null)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#0d1f33] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <p className="text-sm font-bold">{lightbox.title}</p>
                {lightbox.subtitle && (
                  <p className="text-xs text-slate-300">{lightbox.subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
            <div className="flex max-h-[80vh] items-center justify-center bg-black/40 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[72vh] w-auto max-w-full rounded-2xl object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}