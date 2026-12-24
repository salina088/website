import type { HomePageCmsPayload } from "../../../../components/admin/context";
import { DEFAULT_HERO } from "../../../../components/admin/context";

export type SectionTab =
  | "hero"
  | "partners"
  | "expertise"
  | "about"
  | "testimonials"
  | "footer";

export type UploadFolder = "partners" | "expertise" | "about" | "footer";

export type CmsFormSectionKey = "hero" | "about";

export type HeroDraft = HomePageCmsPayload["hero"] & {
  highlightText?: string;
  gradientHighlight?: string;
  primaryCta?: string;
  primaryCtaLabel?: string;
  secondaryCta?: string;
  secondaryCtaLabel?: string;
  showDivider?: boolean;
};

export type FeedbackSetter = (
  fb: { type: "ok" | "err"; text: string; title?: string } | null
) => void;

export interface LightboxImage {
  src: string;
  alt: string;
}

export const inputCls =
  "w-full min-w-0 px-4 py-3 rounded-2xl border border-[#639CC5]/45 bg-white text-sm font-semibold text-[#03203D] placeholder:text-[#03203D]/45 focus:border-[#1B4F7C] focus:outline-none focus:ring-4 focus:ring-[#639CC5]/25 hover:border-[#346E9C]/60 transition-all duration-150";

export const labelCls =
  "block text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#03203D] mb-1.5";

export const cardCls =
  "bg-gradient-to-br from-white via-[#F7FBFF] to-[#E8F2FA] border border-[#639CC5]/40 rounded-[26px] p-6 space-y-5 shadow-[0_18px_42px_-28px_rgba(3,32,61,0.35)] min-w-0 transition-all duration-200";

export const tableWrapCls =
  "overflow-x-auto rounded-2xl border border-[#639CC5]/40 bg-white shadow-[0_10px_24px_-18px_rgba(3,32,61,0.28)]";

export const tableHeadCls =
  "border-b border-[#639CC5]/40 bg-gradient-to-r from-[#EEF5FC] via-[#E6EFF8] to-[#DCEAF6] text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#03203D]";

export const primaryBtnCls =
  "inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1B4F7C] via-[#346E9C] to-[#639CC5] px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_10px_22px_-12px_rgba(3,32,61,0.55)] hover:-translate-y-0.5 hover:brightness-105 transition-all duration-150 cursor-pointer";

export const topicHighlightCls =
  "inline-flex items-center rounded-lg bg-gradient-to-r from-[#DCECF9] to-[#EEF5FC] px-2.5 py-1 font-extrabold text-[#03203D] ring-1 ring-[#639CC5]/35";

export const rowTopicCls =
  "inline-flex items-center rounded-md bg-[#EAF3FC] px-2.5 py-0.5 font-extrabold text-[#03203D] border border-[#639CC5]/30";

export const fileInputCls =
  "text-xs font-bold text-[#03203D] file:mr-3 file:rounded-xl file:border-0 file:bg-gradient-to-r file:from-[#1B4F7C] to-[#568FBC] file:px-3.5 file:py-2 file:text-xs file:font-extrabold file:text-white file:cursor-pointer hover:file:brightness-105 transition";

const FORM_VISIBILITY_STORAGE_KEY = "synthbit_home_cms_form_open_v1";

export function readCmsFormOpen(
  section: CmsFormSectionKey,
  defaultValue = true
): boolean {
  if (typeof window === "undefined") return defaultValue;
  try {
    const raw = window.sessionStorage.getItem(FORM_VISIBILITY_STORAGE_KEY);
    if (!raw) return defaultValue;
    const parsed = JSON.parse(raw) as Partial<Record<CmsFormSectionKey, boolean>>;
    return typeof parsed[section] === "boolean" ? parsed[section] : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function writeCmsFormOpen(
  section: CmsFormSectionKey,
  isOpen: boolean
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(FORM_VISIBILITY_STORAGE_KEY);
    const parsed = raw
      ? (JSON.parse(raw) as Partial<Record<CmsFormSectionKey, boolean>>)
      : {};
    parsed[section] = isOpen;
    window.sessionStorage.setItem(
      FORM_VISIBILITY_STORAGE_KEY,
      JSON.stringify(parsed)
    );
  } catch {
    // Ignore storage errors
  }
}

export function extractCmsPayload<T>(json: unknown): T | null {
  if (!json || typeof json !== "object") return null;
  const obj = json as Record<string, unknown>;
  const dataObj =
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : null;
  const itemObj =
    obj.item && typeof obj.item === "object"
      ? (obj.item as Record<string, unknown>)
      : null;

  const candidate =
    dataObj?.payload ??
    obj.payload ??
    itemObj?.payload ??
    obj.content ??
    dataObj?.content ??
    null;

  return candidate && typeof candidate === "object" ? (candidate as T) : null;
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const copy = [...list];
  const [picked] = copy.splice(from, 1);
  copy.splice(to, 0, picked);
  return copy;
}

export function normalizeHero(raw?: Partial<HeroDraft> | null): HeroDraft {
  const base = DEFAULT_HERO as HeroDraft;
  const merged: HeroDraft = {
    ...base,
    ...(raw ?? {}),
  };

  const highlight =
    merged.gradientHighlight ??
    merged.highlightText ??
    base.gradientHighlight ??
    base.highlightText ??
    "Engineered To Scale";

  const primaryCta =
    merged.primaryCtaLabel ??
    merged.primaryCta ??
    base.primaryCtaLabel ??
    base.primaryCta ??
    "Explore Our Services";

  const secondaryCta =
    merged.secondaryCtaLabel ??
    merged.secondaryCta ??
    base.secondaryCtaLabel ??
    base.secondaryCta ??
    "Inside SynthBit";

  return {
    ...merged,
    tagline: merged.tagline || base.tagline || "SOFTWARE ENGINEERED",
    headline: merged.headline || base.headline || "Custom Software",
    highlightText: highlight,
    gradientHighlight: highlight,
    primaryCta,
    primaryCtaLabel: primaryCta,
    secondaryCta,
    secondaryCtaLabel: secondaryCta,
    showDivider: merged.showDivider ?? base.showDivider ?? true,
  };
}

export async function uploadSectionImage(params: {
  targetKey: string;
  folder: UploadFolder;
  file: File;
  setUploadingTarget: (key: string | null) => void;
  setFeedback: FeedbackSetter;
  onApplied: (url: string) => void;
}) {
  const {
    targetKey,
    folder,
    file,
    setUploadingTarget,
    setFeedback,
    onApplied,
  } = params;

  if (!file.type.startsWith("image/")) {
    setFeedback({
      type: "err",
      title: "Error",
      text: "Only image files are allowed.",
    });
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    setFeedback({
      type: "err",
      title: "Error",
      text: "Max file size is 5MB.",
    });
    return;
  }

  setUploadingTarget(targetKey);
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
      credentials: "include",
    });
    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.url) {
      setFeedback({
        type: "err",
        title: "Upload failed",
        text: data?.error || "Cloudinary upload failed.",
      });
      return;
    }

    onApplied(String(data.url));
    setFeedback({
      type: "ok",
      title: "Uploaded",
      text: "Image uploaded to Cloudinary. Click Publish All to save.",
    });
  } catch {
    setFeedback({
      type: "err",
      title: "Network error",
      text: "Network error during upload.",
    });
  } finally {
    setUploadingTarget(null);
  }
}