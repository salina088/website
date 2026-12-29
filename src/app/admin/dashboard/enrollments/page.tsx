"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  Layers,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useAdmin } from "../../../../components/admin/context";
import type {
  EnrollItem,
  EnrollStatus,
} from "../../../../lib/enrollmentsvalidators";
import { EnrollmentsTable } from "../../../../components/admin/enrollments/enrollmentstable";
import {
  EnrollmentsDrawer,
  type EnrollmentUpdatePayload,
} from "../../../../components/admin/enrollments/enrollmentsdrawer";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  hydrateStudioContent,
  toPersistableEnrollmentsContent,
  type EnrollmentsPageContent,
  type LearningStudioItem,
  type TeamTestimonialItem,
  type TrainingProgramItem,
} from "../../../../lib/enrollmentsContent.shared";
import type { StudioTab } from "./studio.types";
import { StudioTabs } from "./studio-tabs";
import { StudioSidePreview } from "./studio-preview";
import { HeroSection } from "./section/HeroSection";
import { LearningStudioSection } from "./section/LearningStudioSection";
import { ProgramsSection } from "./section/ProgramsSection";
import { TeamQuotesSection } from "./section/TeamQuotesSection";

type ToastType = "success" | "error" | "warning" | "info";
type ToastItem = {
  id: string;
  type: ToastType;
  title: string;
  message: string;
};

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    if (toast.type !== "success") return;
    const timer = window.setTimeout(() => onDismiss(toast.id), 10_000);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.type, onDismiss]);

  const style =
    toast.type === "success"
      ? {
          wrap: "border border-[#7fd19b] bg-[#e6f4ea] text-[#10243d]",
          iconWrap: "bg-[#16a34a] text-white",
          Icon: Check,
        }
      : toast.type === "error"
        ? {
            wrap: "border border-[#f1a4a4] bg-[#fae8e8] text-[#10243d]",
            iconWrap: "bg-[#dc2626] text-white",
            Icon: AlertCircle,
          }
        : toast.type === "warning"
          ? {
              wrap: "border border-[#ebd06c] bg-[#fbf6dc] text-[#10243d]",
              iconWrap: "bg-[#eab308] text-white",
              Icon: AlertTriangle,
            }
          : {
              wrap: "border border-[#a3c2f7] bg-[#e6eefc] text-[#10243d]",
              iconWrap: "bg-[#2563eb] text-white",
              Icon: Info,
            };

  const Icon = style.Icon;

  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-start gap-3 rounded-2xl px-4 py-3.5 shadow-[0_12px_30px_rgba(16,36,61,0.14)] ${style.wrap}`}
    >
      <span
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${style.iconWrap}`}
      >
        {toast.type === "success" ? (
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold leading-snug">{toast.title}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#334155]">
          {toast.message}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="cursor-pointer rounded-md p-0.5 text-[#10243d]/70 hover:bg-black/5 hover:text-[#10243d]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function formatAdminDate(iso?: string): string {
  if (!iso) return "Recent";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Recent";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function extractEnrollments(payload: unknown): Array<Record<string, unknown>> {
  if (!payload || typeof payload !== "object") return [];
  const obj = payload as Record<string, unknown>;
  const dataObj =
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : null;

  const candidate = obj.enrollments ?? dataObj?.enrollments ?? [];
  return Array.isArray(candidate)
    ? (candidate as Array<Record<string, unknown>>)
    : [];
}

function cloneDefaultContent(): EnrollmentsPageContent {
  return hydrateStudioContent(
    structuredClone(DEFAULT_ENROLLMENTS_CONTENT),
    DEFAULT_ENROLLMENTS_CONTENT
  );
}

function mergeWithDefaults(raw: unknown): EnrollmentsPageContent {
  const base = cloneDefaultContent();
  if (!raw || typeof raw !== "object") return base;
  return hydrateStudioContent(raw as Partial<EnrollmentsPageContent>, base);
}

const PRIMARY_PILL_BTN =
  "inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#082644] via-[#0f3d6b] to-[#276096] px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(15,61,107,0.28)] transition hover:brightness-110 disabled:opacity-60";

const SECONDARY_PILL_BTN =
  "inline-flex items-center gap-1.5 rounded-full border border-[#b9d0ea] bg-white px-4 py-2 text-sm font-semibold text-[#0f2238] shadow-[0_2px_8px_rgba(15,56,99,0.06)] transition hover:border-[#7ea6d4] hover:bg-[#eef4fc] disabled:opacity-60";

function EnrollmentsPageStudioPanel() {
  const router = useRouter();
  const [content, setContent] = useState<EnrollmentsPageContent>(
    cloneDefaultContent
  );
  const [activeTab, setActiveTab] = useState<StudioTab>("hero");
  const [resetSignal, setResetSignal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncAction, setSyncAction] = useState<"reset" | "publish" | null>(
    null
  );
  const [showPreview, setShowPreview] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: ToastType, title: string, message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
    },
    []
  );

  const loadContent = useCallback(
    async (options?: { notify?: boolean }) => {
      setLoading(true);
      try {
        const res = await fetch("/api/enrollments-page", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json?.success === false || json?.error) {
          throw new Error(
            json?.message || json?.error || `Failed (${res.status}).`
          );
        }
        setContent(mergeWithDefaults(json?.content ?? json));
        if (options?.notify) {
          pushToast(
            "info",
            "Loaded",
            "Fetched latest studio content from MongoDB."
          );
        }
      } catch (err) {
        pushToast(
          "error",
          "Load Failed",
          err instanceof Error ? err.message : "Could not load CMS content."
        );
      } finally {
        setLoading(false);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  async function saveContentToMongo(
    nextContent: EnrollmentsPageContent,
    meta?: { action?: "reset" | "publish"; section?: StudioTab }
  ) {
    const payload = toPersistableEnrollmentsContent(nextContent);
    const res = await fetch("/api/enrollments-page", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        content: payload,
        action: meta?.action ?? "publish",
        section: meta?.section,
      }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json?.success === false || json?.error) {
      throw new Error(
        json?.message || json?.error || `Failed (${res.status}).`
      );
    }
    return mergeWithDefaults(json?.content ?? payload);
  }

  async function handleReset() {
    const sectionLabel =
      activeTab === "hero"
        ? "Hero"
        : activeTab === "studio"
          ? "Learning Studio"
          : activeTab === "programs"
            ? "Programs"
            : activeTab === "testimonials"
              ? "Team Quotes"
              : "Enrollments";

    const defaults = cloneDefaultContent();
    const nextContent: EnrollmentsPageContent =
      activeTab === "hero"
        ? { ...content, hero: defaults.hero }
        : activeTab === "studio"
          ? { ...content, learningStudio: defaults.learningStudio }
          : activeTab === "programs"
            ? { ...content, programsSection: defaults.programsSection }
            : activeTab === "testimonials"
              ? { ...content, testimonialsSection: defaults.testimonialsSection }
              : defaults;

    setContent(nextContent);
    setResetSignal((n) => n + 1);
    setSaving(true);
    setSyncAction("reset");

    try {
      const saved = await saveContentToMongo(nextContent, {
        action: "reset",
        section: activeTab,
      });
      setContent(saved);
      router.refresh();
      pushToast(
        "success",
        "Reset & Published",
        `${sectionLabel} reset in MongoDB and public site.`
      );
    } catch (err) {
      pushToast(
        "error",
        "Reset Sync Failed",
        err instanceof Error
          ? err.message
          : "Local draft reset, but MongoDB was not updated."
      );
    } finally {
      setSaving(false);
      setSyncAction(null);
    }
  }

  async function handlePublishAll() {
    setSaving(true);
    setSyncAction("publish");
    try {
      const saved = await saveContentToMongo(content, { action: "publish" });
      setContent(saved);
      router.refresh();
      pushToast(
        "success",
        "Success",
        "Enrollments changes published to MongoDB."
      );
    } catch (err) {
      pushToast(
        "error",
        "Publish Failed",
        err instanceof Error ? err.message : "Failed to publish."
      );
    } finally {
      setSaving(false);
      setSyncAction(null);
    }
  }

  function updateStudioItem(index: number, patch: Partial<LearningStudioItem>) {
    setContent((prev) => ({
      ...prev,
      learningStudio: {
        ...prev.learningStudio,
        items: prev.learningStudio.items.map((item, idx) =>
          idx === index ? { ...item, ...patch } : item
        ),
      },
    }));
  }

  function addProgram() {
    const nextIdx = content.programsSection.programs.length + 1;
    const newProgram: TrainingProgramItem = {
      id: `program-${Date.now()}`,
      title: `New Program ${nextIdx}`,
      subtitle: "Hands-on training track",
      description: "Practical curriculum with mentor reviews and projects.",
      level: "beginner",
      duration: "4 weeks",
      studentsLabel: "0+ students",
      ratingLabel: "5.0 rating",
      imageUrl: "/images/training/fullstack.jpg",
      ctaLabel: "Enroll Now",
    };
    setContent((prev) => ({
      ...prev,
      programsSection: {
        ...prev.programsSection,
        programs: [...prev.programsSection.programs, newProgram],
      },
    }));
  }

  function updateProgram(index: number, patch: Partial<TrainingProgramItem>) {
    setContent((prev) => ({
      ...prev,
      programsSection: {
        ...prev.programsSection,
        programs: prev.programsSection.programs.map((item, idx) =>
          idx === index ? { ...item, ...patch } : item
        ),
      },
    }));
  }

  function removeProgram(index: number) {
    setContent((prev) => ({
      ...prev,
      programsSection: {
        ...prev.programsSection,
        programs: prev.programsSection.programs.filter((_, idx) => idx !== index),
      },
    }));
  }

  function addTestimonial() {
    const newQuote: TeamTestimonialItem = {
      id: `quote-${Date.now()}`,
      quote: "Add a short quote from a student, intern, or mentor.",
      author: "Team Member",
      role: "Software Engineer",
      track: "Engineering Track",
      imageUrl: "/images/training/clb.jpg",
    };
    setContent((prev) => ({
      ...prev,
      testimonialsSection: {
        ...prev.testimonialsSection,
        items: [...prev.testimonialsSection.items, newQuote],
      },
    }));
  }

  function updateTestimonial(
    index: number,
    patch: Partial<TeamTestimonialItem>
  ) {
    setContent((prev) => ({
      ...prev,
      testimonialsSection: {
        ...prev.testimonialsSection,
        items: prev.testimonialsSection.items.map((item, idx) =>
          idx === index ? { ...item, ...patch } : item
        ),
      },
    }));
  }

  function removeTestimonial(index: number) {
    setContent((prev) => ({
      ...prev,
      testimonialsSection: {
        ...prev.testimonialsSection,
        items: prev.testimonialsSection.items.filter((_, idx) => idx !== index),
      },
    }));
  }

  const HeroSectionWithReset = HeroSection as React.ComponentType<{
    hero: EnrollmentsPageContent["hero"];
    onChange: (hero: EnrollmentsPageContent["hero"]) => void;
    onNotify?: (
      type: ToastType,
      title: string,
      message: string
    ) => void;
    resetSignal?: number;
  }>;

  const LearningStudioSectionWithReset =
    LearningStudioSection as React.ComponentType<{
      studio: EnrollmentsPageContent["learningStudio"];
      onChange: (studio: EnrollmentsPageContent["learningStudio"]) => void;
      onUpdateItem: (index: number, patch: Partial<LearningStudioItem>) => void;
      onNotify?: (
        type: ToastType,
        title: string,
        message: string
      ) => void;
      resetSignal?: number;
    }>;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-wider text-[#3569a6] uppercase">
            Enrollments Page
          </span>
          <h2 className="text-lg font-bold text-[#10243d] sm:text-xl">
            Enrollments Page Studio
          </h2>
          <p className="text-xs text-[#64758a]">
            Edit Hero, Learning Studio, Programs, and Team Quotes live in
            MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
          >
            {showPreview ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                <span>Hide Preview</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                <span>Show Preview</span>
              </>
            )}
          </button>
          <a
            href="/training"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
          >
            <span>Preview</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#3569a6]" />
          </a>
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={loading || saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{syncAction === "reset" ? "Resetting..." : "Reset"}</span>
          </button>
          <button
            type="button"
            onClick={() => void loadContent({ notify: true })}
            disabled={loading || saving}
            aria-label="Reload CMS content"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#c6d8ec] bg-white text-[#10243d] hover:bg-[#eef4fc] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            />
          </button>
          <button
            type="button"
            onClick={() => void handlePublishAll()}
            disabled={loading || saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-[#082644] via-[#0f3d6b] to-[#276096] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(15,61,107,0.28)] transition hover:brightness-110 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" />
            <span>
              {syncAction === "publish" ? "Publishing..." : "Publish All"}
            </span>
          </button>
        </div>
      </div>

      <StudioTabs activeTab={activeTab} onChange={setActiveTab} />

      {loading ? (
        <div className="rounded-2xl border border-[#dce6f2] bg-white p-10 text-center text-sm text-[#64758a]">
          Loading Enrollments Page Studio...
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-5 ${
            showPreview ? "xl:grid-cols-12" : ""
          }`}
        >
          <div
            className={`rounded-2xl border border-[#dce6f2] bg-white p-4 sm:p-5 ${
              showPreview ? "xl:col-span-7" : ""
            }`}
          >
            {activeTab === "hero" && (
              <HeroSectionWithReset
                hero={content.hero}
                onChange={(hero) => setContent((p) => ({ ...p, hero }))}
                onNotify={pushToast}
                resetSignal={resetSignal}
              />
            )}
            {activeTab === "studio" && (
              <LearningStudioSectionWithReset
                studio={content.learningStudio}
                onChange={(learningStudio) =>
                  setContent((p) => ({ ...p, learningStudio }))
                }
                onUpdateItem={updateStudioItem}
                onNotify={pushToast}
                resetSignal={resetSignal}
              />
            )}
            {activeTab === "programs" && (
              <ProgramsSection
                section={content.programsSection}
                onChange={(programsSection) =>
                  setContent((p) => ({ ...p, programsSection }))
                }
                onAdd={addProgram}
                onUpdate={updateProgram}
                onRemove={removeProgram}
                onNotify={pushToast}
                resetSignal={resetSignal}
              />
            )}
            {activeTab === "testimonials" && (
              <TeamQuotesSection
                section={content.testimonialsSection}
                onChange={(testimonialsSection) =>
                  setContent((p) => ({ ...p, testimonialsSection }))
                }
                onAdd={addTestimonial}
                onUpdate={updateTestimonial}
                onRemove={removeTestimonial}
                onNotify={pushToast}
                resetSignal={resetSignal}
              />
            )}
          </div>

          {showPreview && (
            <div className="xl:col-span-5">
              <StudioSidePreview
                content={content}
                activeTab={activeTab}
                resetSignal={resetSignal}
              />
            </div>
          )}
        </div>
      )}

      {toasts.length > 0 && (
        <div className="pointer-events-none fixed top-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5">
          {toasts.map((toast) => (
            <ToastCard key={toast.id} toast={toast} onDismiss={dismissToast} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function EnrollmentsRoutePage() {
  const router = useRouter();
  const { submissions, searchQuery } = useAdmin();
  const [activeView, setActiveView] = useState<"table" | "studio">("table");
  const [internOnly, setInternOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | EnrollStatus>("all");
  const [localSearch, setLocalSearch] = useState("");
  const [selected, setSelected] = useState<EnrollItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [overrides, setOverrides] = useState<
    Record<string, Partial<EnrollItem> & { deleted?: boolean }>
  >({});

  const [fetchedEnrollments, setFetchedEnrollments] = useState<
    Array<Record<string, unknown>> | null
  >(null);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const loadEnrollments = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const res = await fetch("/api/enroll", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        setFetchError(
          (json as { message?: string })?.message ||
            `Failed to load enrollments (${res.status}).`
        );
        setFetchedEnrollments([]);
        return;
      }

      setFetchedEnrollments(extractEnrollments(json));
    } catch {
      setFetchError("Network error while loading /api/enroll.");
      setFetchedEnrollments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEnrollments();
  }, [loadEnrollments]);

  const effectiveSearch = (localSearch || searchQuery || "")
    .trim()
    .toLowerCase();

  const sourceList = useMemo<Array<Record<string, unknown>>>(() => {
    const contextList = Array.isArray(submissions?.enrollments)
      ? (submissions.enrollments as unknown as Array<Record<string, unknown>>)
      : [];

    if (fetchedEnrollments !== null && fetchedEnrollments.length > 0) {
      return fetchedEnrollments;
    }
    if (contextList.length > 0) {
      return contextList;
    }
    return fetchedEnrollments ?? [];
  }, [submissions, fetchedEnrollments]);

  const items = useMemo<EnrollItem[]>(() => {
    const result: EnrollItem[] = [];

    for (const r of sourceList) {
      const id = String(r._id ?? "");
      const ov = overrides[id];
      if (ov?.deleted) continue;

      const row: EnrollItem = {
        _id: id,
        fullName:
          ov?.fullName !== undefined
            ? String(ov.fullName)
            : String(r.fullName || r.name || "—"),
        email:
          ov?.email !== undefined ? String(ov.email) : String(r.email || ""),
        phone:
          ov?.phone !== undefined ? String(ov.phone) : String(r.phone || ""),
        address:
          ov?.address !== undefined
            ? ov.address
            : r.address
              ? String(r.address)
              : undefined,
        course:
          ov?.course !== undefined
            ? String(ov.course)
            : String(r.course || "—"),
        programId: r.programId ? String(r.programId) : undefined,
        message:
          ov?.message !== undefined
            ? ov.message
            : r.message
              ? String(r.message)
              : undefined,
        status: (ov?.status ||
          (r.status as EnrollStatus) ||
          "new") as EnrollStatus,
        adminNotes:
          ov?.adminNotes !== undefined
            ? ov.adminNotes
            : r.adminNotes
              ? String(r.adminNotes)
              : "",
        createdAt: r.createdAt ? String(r.createdAt) : undefined,
      };

      if (internOnly && !row.course.toLowerCase().includes("intern")) {
        continue;
      }
      if (statusFilter !== "all" && row.status !== statusFilter) {
        continue;
      }
      if (effectiveSearch) {
        const matches = [
          row.fullName,
          row.email,
          row.phone,
          row.address,
          row.course,
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(effectiveSearch));
        if (!matches) continue;
      }

      result.push(row);
    }

    return result;
  }, [sourceList, overrides, internOnly, statusFilter, effectiveSearch]);

  async function patchEnrollment(
    id: string,
    payload: Partial<EnrollmentUpdatePayload>
  ): Promise<boolean> {
    const previousOverride = overrides[id];
    const previousFetched = fetchedEnrollments;
    const previousSelected = selected;

    setSaving(true);
    setFetchError(null);

    setOverrides((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...payload },
    }));
    setFetchedEnrollments((prev) =>
      prev
        ? prev.map((row) =>
            String(row._id ?? "") === id ? { ...row, ...payload } : row
          )
        : prev
    );
    setSelected((prev) =>
      prev && String(prev._id) === id ? { ...prev, ...payload } : prev
    );

    try {
      const res = await fetch(
        `/api/admin/enrollments/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.success === false) {
        throw new Error(
          (data as { message?: string })?.message ||
            `Failed to update enrollment (${res.status}).`
        );
      }

      const serverDoc =
        data && typeof data === "object" && "enrollment" in data
          ? (data.enrollment as Record<string, unknown> | undefined)
          : undefined;

      if (serverDoc) {
        const normalizedId = String(serverDoc._id ?? id);
        setFetchedEnrollments((prev) =>
          prev
            ? prev.map((row) =>
                String(row._id ?? "") === normalizedId
                  ? { ...row, ...serverDoc, _id: normalizedId }
                  : row
              )
            : prev
        );
        setOverrides((prev) => {
          const next = { ...prev };
          delete next[normalizedId];
          return next;
        });
        setSelected((prev) =>
          prev && String(prev._id) === normalizedId
            ? ({ ...prev, ...serverDoc, _id: normalizedId } as EnrollItem)
            : prev
        );
      }

      router.refresh();
      return true;
    } catch (err) {
      setOverrides((prev) => {
        const next = { ...prev };
        if (previousOverride) {
          next[id] = previousOverride;
        } else {
          delete next[id];
        }
        return next;
      });
      setFetchedEnrollments(previousFetched);
      setSelected(previousSelected);
      setFetchError(
        err instanceof Error
          ? err.message
          : "Failed to save enrollment update."
      );
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(id: string, payload: EnrollmentUpdatePayload) {
    const ok = await patchEnrollment(id, payload);
    if (ok) {
      setSelected(null);
    }
  }

  async function handleQuickStatus(id: string, status: EnrollStatus) {
    await patchEnrollment(id, { status });
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this enrollment?"
    );
    if (!confirmed) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/enroll?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete enrollment.");
      }

      setOverrides((prev) => ({
        ...prev,
        [id]: { ...prev[id], deleted: true },
      }));
      setFetchedEnrollments((prev) =>
        prev ? prev.filter((row) => String(row._id) !== id) : prev
      );
      if (selected?._id === id) {
        setSelected(null);
      }
      router.refresh();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Failed to delete enrollment."
      );
    } finally {
      setSaving(false);
    }
  }

  function exportCsv() {
    const headers = [
      "Name",
      "Email",
      "Phone",
      "Address",
      "Course",
      "Status",
      "Date",
    ];
    const lines = items.map((r) =>
      [
        r.fullName || "",
        r.email || "",
        r.phone || "",
        r.address || "",
        r.course || "",
        r.status || "new",
        formatAdminDate(r.createdAt),
      ]
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(",")
    );
    const blob = new Blob([[headers.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "synthbit-enrollments.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalCount = sourceList.length;

  return (
    <div className="w-full overflow-x-clip text-[#10243d]">
      <div className="w-full space-y-4">
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#83a9d7]/50 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.06)] lg:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-[#f7fafe] px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-[#3569a6] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                <span>CMS KEY: ENROLLMENTS-PAGE</span>
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#10243d] sm:text-3xl">
              Training &amp; Intern{" "}
              <span className="font-[Georgia,serif] font-normal italic text-[#3569a6]">
                Enrollments
              </span>
            </h1>
            <p className="mt-0.5 text-sm text-[#64758a]">
              {activeView === "table"
                ? `Showing ${items.length} of ${totalCount} enrollments`
                : "Edit Hero, Learning Studio, Programs, and Team Quotes for the public page."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeView === "table" && (
              <>
                <button
                  type="button"
                  onClick={() => void loadEnrollments()}
                  disabled={loading}
                  className={SECONDARY_PILL_BTN}
                >
                  <RefreshCw
                    className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </button>

                <button
                  type="button"
                  onClick={() => setInternOnly((v) => !v)}
                  className={internOnly ? PRIMARY_PILL_BTN : SECONDARY_PILL_BTN}
                >
                  {internOnly ? "Show All" : "Intern Only"}
                </button>

                <button
                  type="button"
                  onClick={exportCsv}
                  className={PRIMARY_PILL_BTN}
                >
                  <Download className="h-4 w-4" />
                  Export CSV
                </button>
              </>
            )}
          </div>
        </section>

        {/* View Switcher */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#83a9d7]/50 bg-white p-2 shadow-[0_6px_20px_rgba(16,36,61,0.04)]">
          <button
            type="button"
            onClick={() => setActiveView("table")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeView === "table"
                ? "bg-[#10243d] text-white"
                : "text-[#10243d] hover:bg-[#eef4fc]"
            }`}
          >
            <Users className="h-4 w-4" />
            Enrollments ({totalCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveView("studio")}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeView === "studio"
                ? "bg-[#10243d] text-white"
                : "text-[#10243d] hover:bg-[#eef4fc]"
            }`}
          >
            <Layers className="h-4 w-4" />
            Enrollments Page Studio
          </button>
        </div>

        {fetchError && (
          <div className="rounded-2xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-sm text-amber-900 shadow-[0_4px_14px_rgba(16,36,61,0.03)]">
            {fetchError}
          </div>
        )}

        <section className="overflow-hidden rounded-3xl border border-[#83a9d7]/50 bg-white p-4 shadow-[0_12px_32px_rgba(16,36,61,0.05)] sm:p-5">
          {activeView === "table" ? (
            <EnrollmentsTable
              items={items}
              loading={loading}
              saving={saving}
              search={localSearch}
              statusFilter={statusFilter}
              onSearchChange={setLocalSearch}
              onStatusFilterChange={setStatusFilter}
              onQuickStatusChange={handleQuickStatus}
              onSelectItem={setSelected}
              onEditItem={setSelected}
              onDeleteItem={handleDelete}
            />
          ) : (
            <EnrollmentsPageStudioPanel />
          )}
        </section>

        <EnrollmentsDrawer
          item={selected}
          saving={saving}
          onClose={() => setSelected(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}