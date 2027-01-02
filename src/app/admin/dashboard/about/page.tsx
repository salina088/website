"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  Eye,
  EyeOff,
  ExternalLink,
  Flag,
  Layers,
  Lightbulb,
  Maximize2,
  Megaphone,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";

type SectionTab =
  | "hero"
  | "overview"
  | "values"
  | "milestones"
  | "culture"
  | "cta";

type CtaCardIcon = "lightbulb" | "user" | "settings";

interface PublishToastState {
  id: number;
  title: string;
  description: string;
  tone: "success" | "error";
}

interface LightboxMedia {
  src: string;
  alt: string;
  title?: string;
}

interface CtaHighlightCard {
  id: string;
  icon: CtaCardIcon;
  title: string;
  description: string;
}

interface GoalItem {
  id: string;
  icon: "target" | "eye";
  title: string;
  description: string;
  image?: string;
}

interface ValueItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

interface MilestoneItem {
  id: string;
  year: string;
  title: string;
  description: string;
  image?: string;
}

interface CultureHighlight {
  id: string;
  emoji: string;
  label: string;
}

interface ImageSlot {
  src: string;
  alt: string;
}

interface CtaButtonConfig {
  label: string;
  href: string;
}

interface AboutPayload {
  hero: {
    badge: string;
    lineOne: string;
    lineTwo: string;
    highlightLine: string;
    lineFour: string;
    description: string;
    image?: string;
  };
  overview: {
    badge: string;
    title: string;
    description: string;
    image: string;
  };
  goals: GoalItem[];
  goalsSection: ImageSlot;
  values: {
    badge: string;
    title: string;
    subtitle: string;
    items: ValueItem[];
  };
  milestones: {
    badge: string;
    title: string;
    subtitle: string;
    items: MilestoneItem[];
  };
  culture: {
    badge: string;
    titleStart: string;
    titleHighlight: string;
    titleEnd: string;
    description: string;
    highlights: CultureHighlight[];
    images: {
      tall: ImageSlot;
      topRight: ImageSlot;
      bottomRight: ImageSlot;
    };
  };
  cta: {
    badge: string;
    title: string;
    description: string;
    primaryButton: CtaButtonConfig;
    secondaryButton: CtaButtonConfig;
    cards: CtaHighlightCard[];
    highlights: CtaHighlightCard[];
  };
}

type EditTarget =
  | { kind: "hero" }
  | { kind: "overview" }
  | { kind: "goalsSection" }
  | { kind: "goal"; index: number; isNew?: boolean }
  | { kind: "valuesMeta" }
  | { kind: "valueItem"; index: number; isNew?: boolean }
  | { kind: "milestonesMeta" }
  | { kind: "milestoneItem"; index: number; isNew?: boolean }
  | { kind: "cultureMeta" }
  | { kind: "cultureImage"; slot: "tall" | "topRight" | "bottomRight" }
  | { kind: "cultureHighlight"; index: number; isNew?: boolean }
  | { kind: "cta" }
  | { kind: "ctaCard"; index: number; isNew?: boolean }
  | null;

const DEFAULT_CTA_CARDS: CtaHighlightCard[] = [
  {
    id: "cta-c-1",
    icon: "lightbulb",
    title: "Innovation First",
    description: "We turn bold ideas into scalable technology solutions.",
  },
  {
    id: "cta-c-2",
    icon: "user",
    title: "Client Focused",
    description: "Your goals, success and satisfaction are our priority.",
  },
  {
    id: "cta-c-3",
    icon: "settings",
    title: "End-to-End Solutions",
    description: "From strategy to deployment, we've got you covered.",
  },
];

const DEFAULT_MILESTONES: MilestoneItem[] = [
  {
    id: "m-1",
    year: "2024",
    title: "Company Founded",
    description: "Established to transform digital experiences.",
  },
  {
    id: "m-2",
    year: "2025",
    title: "First Major Client",
    description: "Delivered end-to-end platform architecture.",
  },
  {
    id: "m-3",
    year: "2025",
    title: "Global Expansion",
    description: "Opened offices in Europe and Asia to serve international clients.",
  },
  {
    id: "m-4",
    year: "2025",
    title: "Industry Recognition",
    description: "Named 'Best Software Development Company' by Tech Weekly.",
  },
];

const DEFAULT_CULTURE_HIGHLIGHTS: CultureHighlight[] = [
  { id: "h-1", emoji: "🏆", label: "Excellence in everything we do" },
  { id: "h-2", emoji: "🤝", label: "Collaborative & supportive environment" },
  { id: "h-3", emoji: "🚀", label: "Ownership & continuous learning" },
  { id: "h-4", emoji: "🔒", label: "Security & quality by default" },
];

const DEFAULT_ABOUT: AboutPayload = {
  hero: {
    badge: "ABOUT SYNTHBIT",
    lineOne: "Our Innovation",
    lineTwo: "Hub for",
    highlightLine: "Digital",
    lineFour: "Transformation.",
    description:
      "Syntbit Technology Pvt. Ltd. is a technology company delivering innovative IT services, custom software development, AI integration, and digital solutions.",
    image: "/images/about/Collaborate.jpg",
  },
  overview: {
    badge: "WHO WE ARE",
    title: "Building Technology for a Smarter Tomorrow.",
    description:
      "Syntbit Technology Pvt. Ltd. is a team of passionate engineers, designers, and problem-solvers committed to reliable digital solutions.",
    image: "/images/about/Collaborate.jpg",
  },
  goalsSection: {
    src: "/images/about/Collaborate.jpg",
    alt: "Team collaborating in office",
  },
  goals: [
    {
      id: "vision",
      icon: "eye",
      title: "Our Vision",
      description:
        "To be a leading global technology partner, recognized for innovation, excellence, and positive impact.",
      image: "",
    },
    {
      id: "mission",
      icon: "target",
      title: "Our Mission",
      description:
        "To deliver innovative, reliable, and scalable technology solutions that create real value.",
      image: "",
    },
  ],
  values: {
    badge: "WHAT DRIVES US",
    title: "Our Core Values",
    subtitle: "The principles that guide everything we do and every decision we make.",
    items: [
      { id: "innovation", title: "Innovation", description: "We push boundaries with modern engineering.", icon: "lightbulb" },
      { id: "integrity", title: "Integrity", description: "Transparent and ethical partnerships.", icon: "heart" },
      { id: "security", title: "Security", description: "Data and systems protected by design.", icon: "shield" },
      { id: "collaboration", title: "Collaboration", description: "Shared ownership at every step.", icon: "users" },
    ],
  },
  milestones: {
    badge: "OUR JOURNEY",
    title: "Key Milestones",
    subtitle: "A timeline of our growth and achievements.",
    items: DEFAULT_MILESTONES,
  },
  culture: {
    badge: "OUR CULTURE",
    titleStart: "Crafted by ",
    titleHighlight: "Builders",
    titleEnd: ", Built for What Comes Next",
    description:
      "Great software starts with trust, open collaboration, and deep engineering discipline.",
    highlights: DEFAULT_CULTURE_HIGHLIGHTS,
    images: {
      tall: { src: "/images/about/engineer.jpg", alt: "Engineers collaborating" },
      topRight: { src: "/images/about/product.jpg", alt: "Product design review" },
      bottomRight: { src: "/images/about/dashboard.jpg", alt: "Analytics architecture" },
    },
  },
  cta: {
    badge: "READY TO BUILD?",
    title: "Let's Transform Your Digital Presence Together.",
    description:
      "Partner with Syntbit Technology Pvt. Ltd. for custom software, AI integration, and scalable digital solutions.",
    primaryButton: { label: "Start a Project", href: "/start-project" },
    secondaryButton: { label: "Explore Services", href: "/services" },
    cards: DEFAULT_CTA_CARDS,
    highlights: DEFAULT_CTA_CARDS,
  },
};

const TABS: Array<{
  id: SectionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "hero", label: "Hero", icon: Sparkles },
  { id: "overview", label: "Overview", icon: Layers },
  { id: "values", label: "Values", icon: Award },
  { id: "milestones", label: "Milestones", icon: Flag },
  { id: "culture", label: "Culture", icon: Users },
  { id: "cta", label: "CTA", icon: Megaphone },
];

const CULTURE_SLOTS: Array<{
  slot: "tall" | "topRight" | "bottomRight";
  label: string;
  fallback: string;
}> = [
  { slot: "tall", label: "Tall Image", fallback: "/images/about/engineer.jpg" },
  { slot: "topRight", label: "Top-Right Image", fallback: "/images/about/product.jpg" },
  { slot: "bottomRight", label: "Bottom-Right Image", fallback: "/images/about/dashboard.jpg" },
];

function clonePayload(payload: AboutPayload): AboutPayload {
  if (typeof structuredClone === "function") {
    return structuredClone(payload);
  }
  return JSON.parse(JSON.stringify(payload)) as AboutPayload;
}

function stripTrailingArrow(label: string): string {
  return label.replace(/\s*(?:->|→|⟶|➔)\s*$/u, "").trim();
}

function normalizeCtaIcon(icon: unknown): CtaCardIcon {
  if (icon === "user" || icon === "client") return "user";
  if (icon === "settings" || icon === "gear" || icon === "cog") return "settings";
  return "lightbulb";
}

function CtaCardIconBadge({ icon }: { icon: CtaCardIcon }) {
  const Icon =
    icon === "user" ? UserCheck : icon === "settings" ? Settings : Lightbulb;
  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE8F2] bg-[#EEF5FC] text-[#2B638E]">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

function topUpMilestones(items?: MilestoneItem[]): MilestoneItem[] {
  const list = Array.isArray(items) && items.length > 0 ? [...items] : [...DEFAULT_MILESTONES];
  for (const def of DEFAULT_MILESTONES) {
    if (list.length >= 4) break;
    const exists = list.some(
      (it) => it.id === def.id || it.title.trim().toLowerCase() === def.title.toLowerCase()
    );
    if (!exists) list.push({ ...def });
  }
  return list;
}

function topUpHighlights(items?: CultureHighlight[]): CultureHighlight[] {
  const list =
    Array.isArray(items) && items.length > 0
      ? [...items]
      : [...DEFAULT_CULTURE_HIGHLIGHTS];
  for (const def of DEFAULT_CULTURE_HIGHLIGHTS) {
    if (list.length >= 4) break;
    const exists = list.some(
      (it) => it.id === def.id || it.label.trim().toLowerCase() === def.label.toLowerCase()
    );
    if (!exists) list.push({ ...def });
  }
  return list;
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function readString(rec: Record<string, unknown>, key: string, fallback: string): string {
  const val = rec[key];
  return typeof val === "string" ? val : fallback;
}

function readImageSlot(source: unknown, fallback: ImageSlot): ImageSlot {
  if (!isRecord(source)) return { ...fallback };
  return {
    src: readString(source, "src", fallback.src),
    alt: readString(source, "alt", fallback.alt),
  };
}

function normalizePayload(raw: Record<string, unknown>): AboutPayload {
  const heroRec = isRecord(raw.hero) ? raw.hero : {};
  const overviewRec = isRecord(raw.overview) ? raw.overview : {};
  const goalsSectionRec = isRecord(raw.goalsSection) ? raw.goalsSection : {};
  const valuesRec = isRecord(raw.values) ? raw.values : {};
  const milestonesRec = isRecord(raw.milestones) ? raw.milestones : {};
  const cultureRec = isRecord(raw.culture) ? raw.culture : {};
  const ctaRec = isRecord(raw.cta) ? raw.cta : {};

  const goals: GoalItem[] =
    Array.isArray(raw.goals) && raw.goals.length > 0
      ? raw.goals.map((g, idx) => {
          const rec = isRecord(g) ? g : {};
          const rawId = rec.id ?? rec._id;
          return {
            id: typeof rawId === "string" && rawId ? rawId : `goal-${idx + 1}`,
            icon: rec.icon === "eye" ? "eye" : "target",
            title: readString(rec, "title", ""),
            description: readString(rec, "description", ""),
            image: readString(rec, "image", ""),
          };
        })
      : DEFAULT_ABOUT.goals;

  const rawCards = Array.isArray(ctaRec.cards)
    ? ctaRec.cards
    : Array.isArray(ctaRec.highlights)
    ? ctaRec.highlights
    : DEFAULT_CTA_CARDS;

  const ctaCards: CtaHighlightCard[] = rawCards.map((c, idx) => {
    const rec = isRecord(c) ? c : {};
    const rawId = rec.id ?? rec._id;
    return {
      id: typeof rawId === "string" && rawId ? rawId : `cta-c-${idx + 1}`,
      icon: normalizeCtaIcon(rec.icon),
      title: readString(rec, "title", ""),
      description: readString(rec, "description", ""),
    };
  });

  const cultureImages = isRecord(cultureRec.images) ? cultureRec.images : {};
  const primaryBtnRec = isRecord(ctaRec.primaryButton) ? ctaRec.primaryButton : {};
  const secondaryBtnRec = isRecord(ctaRec.secondaryButton) ? ctaRec.secondaryButton : {};

  const valueItems =
    Array.isArray(valuesRec.items) && valuesRec.items.length > 0
      ? valuesRec.items.filter(isRecord).map((it, idx) => ({
          id: typeof it.id === "string" && it.id ? it.id : `val-${idx + 1}`,
          title: readString(it, "title", ""),
          description: readString(it, "description", ""),
          icon: typeof it.icon === "string" ? it.icon : undefined,
        }))
      : DEFAULT_ABOUT.values.items;

  const milestoneItems = Array.isArray(milestonesRec.items)
    ? milestonesRec.items.filter(isRecord).map((it, idx) => ({
        id: typeof it.id === "string" && it.id ? it.id : `m-${idx + 1}`,
        year: readString(it, "year", ""),
        title: readString(it, "title", ""),
        description: readString(it, "description", ""),
        image: typeof it.image === "string" ? it.image : undefined,
      }))
    : undefined;

  const highlightItems = Array.isArray(cultureRec.highlights)
    ? cultureRec.highlights.filter(isRecord).map((it, idx) => ({
        id: typeof it.id === "string" && it.id ? it.id : `h-${idx + 1}`,
        emoji: readString(it, "emoji", "✨"),
        label: readString(it, "label", ""),
      }))
    : undefined;

  return {
    hero: {
      badge: readString(heroRec, "badge", DEFAULT_ABOUT.hero.badge),
      lineOne: readString(heroRec, "lineOne", DEFAULT_ABOUT.hero.lineOne),
      lineTwo: readString(heroRec, "lineTwo", DEFAULT_ABOUT.hero.lineTwo),
      highlightLine: readString(heroRec, "highlightLine", DEFAULT_ABOUT.hero.highlightLine),
      lineFour: readString(heroRec, "lineFour", DEFAULT_ABOUT.hero.lineFour),
      description: readString(heroRec, "description", DEFAULT_ABOUT.hero.description),
      image: readString(heroRec, "image", DEFAULT_ABOUT.hero.image ?? ""),
    },
    overview: {
      badge: readString(overviewRec, "badge", DEFAULT_ABOUT.overview.badge),
      title: readString(overviewRec, "title", DEFAULT_ABOUT.overview.title),
      description: readString(overviewRec, "description", DEFAULT_ABOUT.overview.description),
      image: readString(overviewRec, "image", DEFAULT_ABOUT.overview.image),
    },
    goalsSection: {
      src: readString(goalsSectionRec, "src", DEFAULT_ABOUT.goalsSection.src),
      alt: readString(goalsSectionRec, "alt", DEFAULT_ABOUT.goalsSection.alt),
    },
    goals,
    values: {
      badge: readString(valuesRec, "badge", DEFAULT_ABOUT.values.badge),
      title: readString(valuesRec, "title", DEFAULT_ABOUT.values.title),
      subtitle: readString(valuesRec, "subtitle", DEFAULT_ABOUT.values.subtitle),
      items: valueItems,
    },
    milestones: {
      badge: readString(milestonesRec, "badge", DEFAULT_ABOUT.milestones.badge),
      title: readString(milestonesRec, "title", DEFAULT_ABOUT.milestones.title),
      subtitle: readString(milestonesRec, "subtitle", DEFAULT_ABOUT.milestones.subtitle),
      items: topUpMilestones(milestoneItems),
    },
    culture: {
      badge: readString(cultureRec, "badge", DEFAULT_ABOUT.culture.badge),
      titleStart: readString(cultureRec, "titleStart", DEFAULT_ABOUT.culture.titleStart),
      titleHighlight: readString(
        cultureRec,
        "titleHighlight",
        DEFAULT_ABOUT.culture.titleHighlight
      ),
      titleEnd: readString(cultureRec, "titleEnd", DEFAULT_ABOUT.culture.titleEnd),
      description: readString(cultureRec, "description", DEFAULT_ABOUT.culture.description),
      highlights: topUpHighlights(highlightItems),
      images: {
        tall: readImageSlot(cultureImages.tall, DEFAULT_ABOUT.culture.images.tall),
        topRight: readImageSlot(cultureImages.topRight, DEFAULT_ABOUT.culture.images.topRight),
        bottomRight: readImageSlot(
          cultureImages.bottomRight,
          DEFAULT_ABOUT.culture.images.bottomRight
        ),
      },
    },
    cta: {
      badge: readString(ctaRec, "badge", DEFAULT_ABOUT.cta.badge),
      title: readString(ctaRec, "title", DEFAULT_ABOUT.cta.title),
      description: readString(ctaRec, "description", DEFAULT_ABOUT.cta.description),
      primaryButton: {
        label: stripTrailingArrow(
          readString(primaryBtnRec, "label", DEFAULT_ABOUT.cta.primaryButton.label)
        ),
        href: "/start-project",
      },
      secondaryButton: {
        label: readString(
          secondaryBtnRec,
          "label",
          DEFAULT_ABOUT.cta.secondaryButton.label
        ),
        href: readString(secondaryBtnRec, "href", DEFAULT_ABOUT.cta.secondaryButton.href),
      },
      cards: ctaCards,
      highlights: ctaCards,
    },
  };
}

async function uploadViaApiRoute(file: File, folder = "synthbit/about"): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  body.append("folder", folder);

  const res = await fetch("/api/upload", {
    method: "POST",
    credentials: "include",
    body,
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  const nested = isRecord(data.data) ? data.data : undefined;
  const uploadedUrl = data.url ?? data.secure_url ?? nested?.url ?? nested?.secure_url;
  if (!res.ok || typeof uploadedUrl !== "string" || !uploadedUrl) {
    throw new Error(
      typeof data.message === "string" ? data.message : `Upload failed (${res.status}).`
    );
  }
  return uploadedUrl;
}

function PublishButtonToast({
  toast,
  onDismiss,
}: {
  toast: PublishToastState | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;
  const isError = toast.tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live="polite"
      className={`absolute right-0 bottom-full z-40 mb-2.5 flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border px-4 py-3 shadow-[0_10px_28px_rgba(3,32,61,0.18)] ${
        isError
          ? "border-rose-300 border-l-4 border-l-[#DC2626] bg-[#FBEAEA] text-[#111827]"
          : "border-[#86EFAC] border-l-4 border-l-[#15803D] bg-[#E6F2E8] text-[#111827]"
      }`}
    >
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white ${
          isError ? "bg-[#DC2626]" : "bg-[#15803D]"
        }`}
      >
        {isError ? <X className="h-3 w-3 stroke-[3]" /> : <Check className="h-3 w-3 stroke-[3]" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold leading-snug">{toast.title}</p>
        <p className="mt-0.5 text-xs leading-snug text-[#1F2937]">{toast.description}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-[#111827]/75 transition hover:bg-black/5 hover:text-[#111827]"
      >
        <X className="h-3.5 w-3.5 stroke-[2.5]" />
      </button>
    </div>
  );
}

function ImageLightboxModal({
  media,
  onClose,
}: {
  media: LightboxMedia | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!media) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [media, onClose]);

  if (!media) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={media.title || media.alt || "Full screen image preview"}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#03203D]/90 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl overflow-hidden rounded-3xl border border-white/15 bg-[#091A2C] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">
              {media.title || media.alt || "Image Preview"}
            </p>
            {media.alt && media.title && media.alt !== media.title && (
              <p className="truncate text-xs text-slate-300">{media.alt}</p>
            )}
          </div>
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
            src={media.src}
            alt={media.alt}
            className="max-h-[76vh] w-auto max-w-full rounded-2xl object-contain"
          />
        </div>
      </div>
    </div>
  );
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

function TableWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#639CC5]/30 bg-[#F9FCFF] shadow-[0_6px_20px_rgba(3,32,61,0.03)]">
      <table className="w-full min-w-[640px] border-collapse text-left">{children}</table>
    </div>
  );
}

function TableHeadRow({ cols }: { cols: string[] }) {
  return (
    <tr className="border-b border-[#DCE8F2] bg-[#EEF5FC] text-[11px] font-bold tracking-wider text-[#2B638E] uppercase">
      {cols.map((col) => (
        <th key={col} className="px-4 py-3">
          {col}
        </th>
      ))}
    </tr>
  );
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBDCEB] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition hover:bg-[#EEF5FC]"
    >
      <Pencil className="h-3.5 w-3.5 text-[#0F2942]" />
      <span>Edit</span>
    </button>
  );
}

function DeleteButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
    >
      <Trash2 className="h-3.5 w-3.5" />
      <span>Delete</span>
    </button>
  );
}

function Thumb({
  src,
  fallback,
  alt,
  title,
  onOpenLightbox,
}: {
  src?: string;
  fallback: string;
  alt: string;
  title?: string;
  onOpenLightbox?: (media: LightboxMedia) => void;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const safeSrc = src?.trim() ? src.trim() : fallback;

  const openFullScreen = () => {
    if (!onOpenLightbox) return;
    onOpenLightbox({
      src: imgRef.current?.currentSrc || safeSrc,
      alt,
      title: title || alt,
    });
  };

  return (
    <div className="group relative inline-flex h-11 w-16 overflow-hidden rounded-lg border border-[#639CC5]/30 bg-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={safeSrc}
        alt={alt}
        className="h-full w-full object-cover"
        onError={(e) => {
          if (!e.currentTarget.dataset.fb) {
            e.currentTarget.dataset.fb = "1";
            e.currentTarget.src = fallback;
          }
        }}
      />
      {onOpenLightbox && <LightboxOverlayButton onClick={openFullScreen} />}
    </div>
  );
}

function PreviewImg({
  src,
  fallback,
  alt,
  title,
  className = "h-36 w-full rounded-xl border border-[#639CC5]/30 object-cover",
  onOpenLightbox,
}: {
  src?: string;
  fallback: string;
  alt: string;
  title?: string;
  className?: string;
  onOpenLightbox?: (media: LightboxMedia) => void;
}) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const safeSrc = src?.trim() ? src.trim() : fallback;

  const openFullScreen = () => {
    if (!onOpenLightbox) return;
    onOpenLightbox({
      src: imgRef.current?.currentSrc || safeSrc,
      alt,
      title: title || alt,
    });
  };

  return (
    <div className="group relative overflow-hidden rounded-xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={safeSrc}
        alt={alt}
        className={className}
        onError={(e) => {
          if (!e.currentTarget.dataset.fb) {
            e.currentTarget.dataset.fb = "1";
            e.currentTarget.src = fallback;
          }
        }}
      />
      {onOpenLightbox && <LightboxOverlayButton onClick={openFullScreen} />}
    </div>
  );
}

function InlineMediaField({
  label,
  value,
  fallback,
  uploading,
  onUpload,
  onRemove,
  onOpenLightbox,
}: {
  label: string;
  value: string;
  fallback: string;
  uploading: boolean;
  onUpload: (file: File) => void;
  onRemove: () => void;
  onOpenLightbox?: (media: LightboxMedia) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const previewSrc = value?.trim() ? value.trim() : fallback;
  const cleanLabel = label.replace(/\s*URL$/i, "");

  return (
    <div className="space-y-2">
      <span className="block text-[11px] font-bold tracking-wider text-[#4C617A] uppercase">
        {cleanLabel}
      </span>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="cursor-pointer rounded-lg border border-[#639CC5]/45 bg-[#EEF5FC] px-3 py-1.5 text-xs font-bold text-[#03203D] hover:bg-[#E1EFFB] disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Choose File"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.currentTarget.value = "";
            if (file) onUpload(file);
          }}
        />
        <div className="group relative inline-flex h-11 w-16 overflow-hidden rounded-lg border border-[#639CC5]/30 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imgRef}
            src={previewSrc}
            alt={cleanLabel}
            className="h-full w-full object-cover"
            onError={(e) => {
              if (!e.currentTarget.dataset.fb) {
                e.currentTarget.dataset.fb = "1";
                e.currentTarget.src = fallback;
              }
            }}
          />
          {onOpenLightbox && (
            <LightboxOverlayButton
              onClick={() =>
                onOpenLightbox({
                  src: imgRef.current?.currentSrc || previewSrc,
                  alt: cleanLabel,
                  title: cleanLabel,
                })
              }
            />
          )}
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="cursor-pointer text-xs font-bold text-rose-600 hover:underline"
        >
          Remove
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold tracking-wider text-[#4C617A] uppercase">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#639CC5]/40 bg-[#F9FCFF] px-3.5 py-2 text-sm text-[#03203D] outline-none focus:border-[#2B638E]"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold tracking-wider text-[#4C617A] uppercase">
        {label}
      </span>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#639CC5]/40 bg-[#F9FCFF] px-3.5 py-2 text-sm text-[#03203D] outline-none focus:border-[#2B638E]"
      />
    </label>
  );
}

function SectionLivePreview({
  activeTab,
  form,
  onOpenLightbox,
}: {
  activeTab: SectionTab;
  form: AboutPayload;
  onOpenLightbox: (media: LightboxMedia) => void;
}) {
  switch (activeTab) {
    case "overview":
      return (
        <div className="space-y-3">
          <span className="inline-block rounded-full border border-[#639CC5]/35 bg-[#EEF5FC] px-3 py-1 font-mono text-[11px] font-semibold text-[#2B638E] uppercase">
            {form.overview.badge}
          </span>
          <h3 className="text-xl font-extrabold text-[#03203D]">{form.overview.title}</h3>
          <PreviewImg
            src={form.overview.image}
            fallback="/images/about/Collaborate.jpg"
            alt="Overview"
            title="Overview Image"
            onOpenLightbox={onOpenLightbox}
          />
          <p className="text-sm text-[#4C617A]">{form.overview.description}</p>
          {form.goals.length > 0 && (
            <div className="space-y-2.5 pt-2">
              {form.goals.map((g, i) => (
                <div
                  key={g.id || i}
                  className="space-y-1 rounded-2xl border border-[#639CC5]/25 bg-[#F9FCFF] p-3.5"
                >
                  <span className="inline-block rounded-md border border-[#639CC5]/30 bg-[#EEF5FC] px-2 py-0.5 font-mono text-[10px] font-bold text-[#2B638E] uppercase">
                    {g.icon}
                  </span>
                  <div className="text-sm font-bold text-[#03203D]">{g.title}</div>
                  <p className="text-xs text-[#4C617A]">{g.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    case "values":
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-extrabold text-[#03203D]">{form.values.title}</h3>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {form.values.items.map((item, i) => (
              <div
                key={item.id || i}
                className="rounded-xl border border-[#639CC5]/25 bg-[#F9FCFF] p-3"
              >
                <div className="text-sm font-bold text-[#03203D]">{item.title}</div>
                <p className="mt-0.5 text-xs text-[#4C617A]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      );
    case "milestones":
      return (
        <div className="space-y-3">
          <div className="space-y-1.5 rounded-2xl border border-[#639CC5]/25 bg-[#F9FCFF] p-3.5 text-center">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#639CC5]/35 bg-[#EEF5FC] px-3 py-0.5 font-mono text-[10px] font-semibold text-[#2B638E] uppercase">
              <span>✳</span>
              <span>{form.milestones.badge || "OUR JOURNEY"}</span>
            </span>
            <h3 className="text-lg font-extrabold text-[#03203D]">
              {form.milestones.title || "Key Milestones"}
            </h3>
            <p className="text-xs text-[#4C617A]">
              {form.milestones.subtitle || "A timeline of our growth and achievements."}
            </p>
          </div>
          {form.milestones.items.map((m, i) => (
            <div
              key={m.id || i}
              className="space-y-1.5 rounded-2xl border border-[#639CC5]/25 bg-[#F9FCFF] p-3.5"
            >
              <div className="text-xs font-bold text-[#2B638E]">{m.year}</div>
              <div className="text-sm font-bold text-[#03203D]">{m.title}</div>
              <p className="text-xs text-[#4C617A]">{m.description}</p>
            </div>
          ))}
        </div>
      );
    case "culture":
      return (
        <div className="space-y-3">
          <h3 className="text-lg font-extrabold text-[#03203D]">
            {form.culture.titleStart}{" "}
            <span className="italic text-[#2B638E]">{form.culture.titleHighlight}</span>
            {form.culture.titleEnd}
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <PreviewImg
              src={form.culture.images.tall.src}
              fallback="/images/about/engineer.jpg"
              alt={form.culture.images.tall.alt || "Tall Image"}
              title="Culture · Tall Image"
              className="row-span-2 h-full min-h-32 w-full rounded-xl object-cover"
              onOpenLightbox={onOpenLightbox}
            />
            <PreviewImg
              src={form.culture.images.topRight.src}
              fallback="/images/about/product.jpg"
              alt={form.culture.images.topRight.alt || "Top-Right Image"}
              title="Culture · Top-Right Image"
              className="h-20 w-full rounded-xl object-cover"
              onOpenLightbox={onOpenLightbox}
            />
            <PreviewImg
              src={form.culture.images.bottomRight.src}
              fallback="/images/about/dashboard.jpg"
              alt={form.culture.images.bottomRight.alt || "Bottom-Right Image"}
              title="Culture · Bottom-Right Image"
              className="h-20 w-full rounded-xl object-cover"
              onOpenLightbox={onOpenLightbox}
            />
          </div>
          <p className="text-xs text-[#4C617A]">{form.culture.description}</p>
          <ul className="space-y-1.5">
            {form.culture.highlights.map((h, i) => (
              <li
                key={h.id || i}
                className="rounded-xl border border-[#639CC5]/25 bg-[#F9FCFF] px-3 py-2 text-xs font-semibold text-[#03203D]"
              >
                {h.emoji} {h.label}
              </li>
            ))}
          </ul>
        </div>
      );
    case "cta":
      return (
        <div className="space-y-3">
          {form.cta.cards.length > 0 && (
            <div className="grid grid-cols-1 gap-2">
              {form.cta.cards.map((card, i) => (
                <div
                  key={card.id || i}
                  className="space-y-1 rounded-2xl border border-[#DCE8F2] bg-white p-3 shadow-[0_4px_14px_rgba(3,32,61,0.04)]"
                >
                  <div className="flex items-center gap-2">
                    <CtaCardIconBadge icon={card.icon} />
                    <div className="text-xs font-bold text-[#03203D]">{card.title}</div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#4C617A]">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2.5 rounded-2xl border border-[#DCE8F2] bg-gradient-to-b from-[#F4F9FF] to-[#EBF4FF] p-4 text-center">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#DCE8F2] bg-white px-3 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#2B638E] uppercase">
              <span>✦</span>
              <span>{form.cta.badge}</span>
            </span>
            <h3 className="font-serif text-base font-bold leading-snug text-[#03203D]">
              {form.cta.title}
            </h3>
            <p className="text-xs leading-relaxed text-[#4C617A]">{form.cta.description}</p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="rounded-lg bg-[#091A2C] px-3.5 py-1.5 text-xs font-semibold text-white">
                {form.cta.primaryButton.label}
              </span>
              <span className="rounded-lg border border-[#DCE8F2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F2942]">
                {form.cta.secondaryButton.label}
              </span>
            </div>
          </div>
        </div>
      );
    case "hero":
    default:
      return (
        <div className="space-y-3">
          <span className="inline-block rounded-full border border-[#639CC5]/35 bg-[#EEF5FC] px-3 py-1 font-mono text-[11px] font-semibold text-[#2B638E] uppercase">
            {form.hero.badge}
          </span>
          <h3 className="text-xl font-extrabold leading-tight text-[#03203D]">
            {form.hero.lineOne} {form.hero.lineTwo}{" "}
            <span className="italic text-[#2B638E]">{form.hero.highlightLine}</span>{" "}
            {form.hero.lineFour}
          </h3>
          {form.hero.image && (
            <PreviewImg
              src={form.hero.image}
              fallback="/images/about/Collaborate.jpg"
              alt="Hero"
              title="Hero Image"
              className="h-32 w-full rounded-xl object-cover"
              onOpenLightbox={onOpenLightbox}
            />
          )}
          <p className="text-sm text-[#4C617A]">{form.hero.description}</p>
        </div>
      );
  }
}

export default function AdminAboutDashboardPage() {
  const [activeTab, setActiveTab] = useState<SectionTab>("hero");
  const [showPreview, setShowPreview] = useState(true);
  const [form, setForm] = useState<AboutPayload>(() => clonePayload(DEFAULT_ABOUT));
  const [draft, setDraft] = useState<AboutPayload>(() => clonePayload(DEFAULT_ABOUT));
  const [editTarget, setEditTarget] = useState<EditTarget>(null);
  const [lightbox, setLightbox] = useState<LightboxMedia | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [publishToast, setPublishToast] = useState<PublishToastState | null>(null);
  const publishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showPublishToast = useCallback(
    (tone: "success" | "error", title: string, description: string) => {
      if (publishTimerRef.current) {
        clearTimeout(publishTimerRef.current);
        publishTimerRef.current = null;
      }
      const id = Date.now();
      setPublishToast({ id, tone, title, description });
      if (tone === "success") {
        publishTimerRef.current = setTimeout(() => {
          setPublishToast((curr) => (curr?.id === id ? null : curr));
        }, 10_000);
      }
    },
    []
  );

  const dismissPublishToast = useCallback(() => {
    if (publishTimerRef.current) {
      clearTimeout(publishTimerRef.current);
      publishTimerRef.current = null;
    }
    setPublishToast(null);
  }, []);

  useEffect(() => {
    return () => {
      if (publishTimerRef.current) {
        clearTimeout(publishTimerRef.current);
      }
    };
  }, []);

  const loadAbout = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/about?t=${Date.now()}`, {
        credentials: "include",
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok || data.success === false) return;
      const source = data.about ?? data.data;
      if (isRecord(source)) {
        setForm(normalizePayload(source));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAbout();
  }, [loadAbout]);

  const openEditor = useCallback(
    (target: NonNullable<EditTarget>) => {
      const nextDraft = clonePayload(form);

      if (target.kind === "goal" && target.isNew) {
        nextDraft.goals.push({
          id: `goal-${Date.now()}`,
          icon: "target",
          title: "",
          description: "",
          image: "",
        });
        setDraft(nextDraft);
        setEditTarget({ kind: "goal", index: nextDraft.goals.length - 1, isNew: true });
        return;
      }

      if (target.kind === "valueItem" && target.isNew) {
        nextDraft.values.items.push({
          id: `val-${Date.now()}`,
          title: "",
          description: "",
          icon: "sparkles",
        });
        setDraft(nextDraft);
        setEditTarget({
          kind: "valueItem",
          index: nextDraft.values.items.length - 1,
          isNew: true,
        });
        return;
      }

      if (target.kind === "milestoneItem" && target.isNew) {
        nextDraft.milestones.items.push({
          id: `m-${Date.now()}`,
          year: String(new Date().getFullYear()),
          title: "",
          description: "",
        });
        setDraft(nextDraft);
        setEditTarget({
          kind: "milestoneItem",
          index: nextDraft.milestones.items.length - 1,
          isNew: true,
        });
        return;
      }

      if (target.kind === "cultureHighlight" && target.isNew) {
        nextDraft.culture.highlights.push({
          id: `h-${Date.now()}`,
          emoji: "✨",
          label: "",
        });
        setDraft(nextDraft);
        setEditTarget({
          kind: "cultureHighlight",
          index: nextDraft.culture.highlights.length - 1,
          isNew: true,
        });
        return;
      }

      if (target.kind === "ctaCard" && target.isNew) {
        nextDraft.cta.cards.push({
          id: `cta-c-${Date.now()}`,
          icon: "lightbulb",
          title: "",
          description: "",
        });
        nextDraft.cta.highlights = nextDraft.cta.cards;
        setDraft(nextDraft);
        setEditTarget({
          kind: "ctaCard",
          index: nextDraft.cta.cards.length - 1,
          isNew: true,
        });
        return;
      }

      setDraft(nextDraft);
      setEditTarget(target);
    },
    [form]
  );

  const applyModalChanges = () => {
    const nextForm = clonePayload(draft);
    nextForm.cta.highlights = nextForm.cta.cards;
    setForm(nextForm);
    setEditTarget(null);
  };

  const handleUpload = async (key: string, file: File, onUrl: (url: string) => void) => {
    setUploadingKey(key);
    try {
      const url = await uploadViaApiRoute(file, "synthbit/about");
      onUrl(url);
    } finally {
      setUploadingKey(null);
    }
  };

  const persistPayload = async (
    payload: AboutPayload,
    options?: { showSuccessToast?: boolean; toastTitle?: string; toastMessage?: string }
  ) => {
    const showSuccessToast = options?.showSuccessToast ?? false;
    setSaving(true);
    const cards = Array.isArray(payload.cta.cards) ? payload.cta.cards : [];
    const payloadToSave: AboutPayload = {
      ...payload,
      goals: payload.goals.map((g) => ({ ...g, image: "" })),
      cta: {
        badge: payload.cta.badge,
        title: payload.cta.title,
        description: payload.cta.description,
        primaryButton: {
          label: stripTrailingArrow(payload.cta.primaryButton.label) || "Start a Project",
          href: "/start-project",
        },
        secondaryButton: payload.cta.secondaryButton,
        cards,
        highlights: cards,
      },
    };

    try {
      const res = await fetch("/api/about", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadToSave),
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok || data.success === false) {
        if (showSuccessToast) {
          showPublishToast(
            "error",
            "Save Failed",
            typeof data.message === "string"
              ? data.message
              : `Failed to save About content (${res.status}).`
          );
        }
        return;
      }

      const updated = data.about ?? data.data;
      const finalDoc = isRecord(updated)
        ? normalizePayload(updated)
        : normalizePayload(payloadToSave as unknown as Record<string, unknown>);

      setForm(finalDoc);

      if (showSuccessToast) {
        showPublishToast(
          "success",
          options?.toastTitle ?? "Success",
          options?.toastMessage ??
            (typeof data.message === "string"
              ? data.message
              : "About Us changes published to MongoDB.")
        );
      }
    } catch {
      if (showSuccessToast) {
        showPublishToast("error", "Save Failed", "Network error while saving /api/about.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePublishAll = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistPayload(form, {
      showSuccessToast: true,
      toastTitle: "Success",
      toastMessage: "About Us changes published to MongoDB.",
    });
  };

  const handleReset = async () => {
    const defaults = clonePayload(DEFAULT_ABOUT);
    setEditTarget(null);
    setLightbox(null);
    setForm(defaults);
    await persistPayload(defaults, {
      showSuccessToast: true,
      toastTitle: "Reset Complete",
      toastMessage: "All About Us changes were reset to defaults.",
    });
  };

  const deleteRepeaterRow = async (
    type: "goal" | "value" | "milestone" | "highlight" | "ctaCard",
    index: number
  ) => {
    const next = clonePayload(form);
    if (type === "goal") next.goals = next.goals.filter((_, i) => i !== index);
    if (type === "value") next.values.items = next.values.items.filter((_, i) => i !== index);
    if (type === "milestone")
      next.milestones.items = next.milestones.items.filter((_, i) => i !== index);
    if (type === "highlight")
      next.culture.highlights = next.culture.highlights.filter((_, i) => i !== index);
    if (type === "ctaCard") {
      next.cta.cards = next.cta.cards.filter((_, i) => i !== index);
      next.cta.highlights = next.cta.cards;
    }
    setForm(next);
    await persistPayload(next, { showSuccessToast: false });
  };

  const restoreDefaultFour = async (section: "milestones" | "culture") => {
    const next = clonePayload(form);
    if (section === "milestones") {
      next.milestones.items = clonePayload(DEFAULT_ABOUT).milestones.items;
    } else {
      next.culture.highlights = clonePayload(DEFAULT_ABOUT).culture.highlights;
    }
    setForm(next);
    await persistPayload(next, { showSuccessToast: false });
  };

  const activeTabMeta = useMemo(
    () => TABS.find((t) => t.id === activeTab) ?? TABS[0],
    [activeTab]
  );

  const activeCtaCard =
    editTarget?.kind === "ctaCard" && editTarget.index >= 0
      ? draft.cta.cards[editTarget.index]
      : undefined;

  return (
    <div className="w-full overflow-x-clip text-[#03203D]">
      <form onSubmit={(e) => void handlePublishAll(e)} className="w-full space-y-4">
        <header className="flex flex-col gap-4 rounded-3xl border border-[#639CC5]/35 bg-white p-5 shadow-[0_12px_32px_rgba(3,32,61,0.06)] lg:flex-row lg:items-center lg:justify-between lg:p-6">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#639CC5]/35 bg-[#EEF5FC] px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.22em] text-[#2B638E] uppercase">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#2B638E]" aria-hidden="true" />
              <span>CMS KEY: ABOUT-PAGE</span>
            </span>
            <h1 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#03203D] sm:text-4xl">
              About Page{" "}
              <span className="font-serif italic font-medium text-[#2B638E]">Studio</span>
            </h1>
            <p className="mt-1 text-sm text-[#4C617A] sm:text-base">
              Section editor with Cloudinary uploads via{" "}
              <code className="font-mono text-xs">/api/upload</code> and MongoDB publishing.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/35 bg-white px-3.5 py-2 text-xs font-semibold text-[#03203D] hover:bg-[#EEF5FC] sm:text-sm"
            >
              {showPreview ? (
                <EyeOff className="h-4 w-4 text-[#2B638E]" />
              ) : (
                <Eye className="h-4 w-4 text-[#2B638E]" />
              )}
              <span>{showPreview ? "Hide Preview" : "Show Preview"}</span>
            </button>
            <Link
              href="/about"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/35 bg-white px-3.5 py-2 text-xs font-semibold text-[#03203D] hover:bg-[#EEF5FC] sm:text-sm"
            >
              <span>Preview</span>
              <ExternalLink className="h-4 w-4 text-[#2B638E]" />
            </Link>
            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={loading || saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/35 bg-white px-3.5 py-2 text-xs font-semibold text-[#03203D] hover:bg-[#EEF5FC] disabled:opacity-50 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4 text-[#2B638E]" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => void loadAbout()}
              disabled={loading || saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/35 bg-white px-3.5 py-2 text-xs font-semibold text-[#03203D] hover:bg-[#EEF5FC] disabled:opacity-50 sm:text-sm"
              title="Reload from MongoDB"
            >
              <RefreshCw className={`h-4 w-4 text-[#2B638E] ${loading ? "animate-spin" : ""}`} />
            </button>

            <div className="relative">
              <PublishButtonToast toast={publishToast} onDismiss={dismissPublishToast} />
              <button
                type="submit"
                disabled={saving || loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_24px_-10px_rgba(3,32,61,0.72)] hover:opacity-95 disabled:opacity-50 sm:text-sm"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? "Publishing..." : "Publish All"}</span>
              </button>
            </div>
          </div>
        </header>

        <nav
          aria-label="About Us sections"
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#639CC5]/30 bg-white p-2 shadow-[0_6px_20px_rgba(3,32,61,0.04)]"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  isActive
                    ? "bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] text-white shadow-[0_8px_18px_-8px_rgba(3,32,61,0.7)]"
                    : "text-[#03203D]/80 hover:bg-[#EEF5FC] hover:text-[#03203D]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className={`grid grid-cols-1 gap-5 ${showPreview ? "xl:grid-cols-12" : ""}`}>
          <section
            className={`space-y-4 rounded-3xl border border-[#639CC5]/35 bg-white p-5 shadow-[0_12px_32px_rgba(3,32,61,0.05)] sm:p-6 ${
              showPreview ? "xl:col-span-8" : ""
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#03203D]">
                  {activeTabMeta.label} Section
                </h2>
                <p className="text-xs text-[#4C617A]">
                  Edit fields directly or use <strong>Edit</strong> / <strong>Add</strong> /{" "}
                  <strong>Delete</strong>, then click <strong>Publish All</strong>.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeTab === "values" && (
                  <button
                    type="button"
                    onClick={() => openEditor({ kind: "valueItem", index: -1, isNew: true })}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Value</span>
                  </button>
                )}
                {activeTab === "milestones" && (
                  <>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void restoreDefaultFour("milestones")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/45 bg-[#EEF5FC] px-3 py-2 text-xs font-bold text-[#03203D] hover:bg-[#E1EFFB] disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#2B638E]" />
                      <span>Restore 4 Defaults</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openEditor({ kind: "milestoneItem", index: -1, isNew: true })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Milestone</span>
                    </button>
                  </>
                )}
                {activeTab === "culture" && (
                  <>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void restoreDefaultFour("culture")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/45 bg-[#EEF5FC] px-3 py-2 text-xs font-bold text-[#03203D] hover:bg-[#E1EFFB] disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#2B638E]" />
                      <span>Restore 4 Defaults</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openEditor({ kind: "cultureHighlight", index: -1, isNew: true })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Highlight</span>
                    </button>
                  </>
                )}
                {activeTab === "cta" && (
                  <button
                    type="button"
                    onClick={() => openEditor({ kind: "ctaCard", index: -1, isNew: true })}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Card</span>
                  </button>
                )}
              </div>
            </div>

            {activeTab === "hero" && (
              <div className="space-y-4 rounded-2xl border border-[#639CC5]/30 bg-[#F9FCFF] p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-bold tracking-wider text-[#2B638E] uppercase">
                    Hero Content
                  </span>
                  <EditButton onClick={() => openEditor({ kind: "hero" })} />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field
                    label="Badge"
                    value={form.hero.badge}
                    onChange={(v) => setForm((p) => ({ ...p, hero: { ...p.hero, badge: v } }))}
                  />
                  <Field
                    label="Line One"
                    value={form.hero.lineOne}
                    onChange={(v) => setForm((p) => ({ ...p, hero: { ...p.hero, lineOne: v } }))}
                  />
                  <Field
                    label="Line Two"
                    value={form.hero.lineTwo}
                    onChange={(v) => setForm((p) => ({ ...p, hero: { ...p.hero, lineTwo: v } }))}
                  />
                  <Field
                    label="Highlight Line"
                    value={form.hero.highlightLine}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, hero: { ...p.hero, highlightLine: v } }))
                    }
                  />
                  <Field
                    label="Line Four"
                    value={form.hero.lineFour}
                    onChange={(v) => setForm((p) => ({ ...p, hero: { ...p.hero, lineFour: v } }))}
                  />
                </div>
                <InlineMediaField
                  label="Hero Image"
                  value={form.hero.image ?? ""}
                  fallback="/images/about/Collaborate.jpg"
                  uploading={uploadingKey === "hero.inline"}
                  onUpload={(file) =>
                    void handleUpload("hero.inline", file, (url) =>
                      setForm((p) => ({ ...p, hero: { ...p.hero, image: url } }))
                    )
                  }
                  onRemove={() => setForm((p) => ({ ...p, hero: { ...p.hero, image: "" } }))}
                  onOpenLightbox={setLightbox}
                />
                <TextAreaField
                  label="Description"
                  value={form.hero.description}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, hero: { ...p.hero, description: v } }))
                  }
                />
              </div>
            )}

            {activeTab === "overview" && (
              <div className="space-y-4 rounded-2xl border border-[#639CC5]/30 bg-[#F9FCFF] p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-bold tracking-wider text-[#2B638E] uppercase">
                    Overview Content
                  </span>
                  <EditButton onClick={() => openEditor({ kind: "overview" })} />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field
                    label="Badge"
                    value={form.overview.badge}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, overview: { ...p.overview, badge: v } }))
                    }
                  />
                  <Field
                    label="Title"
                    value={form.overview.title}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, overview: { ...p.overview, title: v } }))
                    }
                  />
                </div>
                <TextAreaField
                  label="Description"
                  value={form.overview.description}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, overview: { ...p.overview, description: v } }))
                  }
                />
              </div>
            )}

            {activeTab === "values" && (
              <div className="space-y-4">
                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["Meta", "Title", "Subtitle", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    <tr>
                      <td className="px-4 py-3.5 text-xs font-bold text-[#2B638E]">
                        {form.values.badge}
                      </td>
                      <td className="px-4 py-3.5 text-sm font-bold text-[#0F2942]">
                        {form.values.title}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {form.values.subtitle}
                      </td>
                      <td className="px-4 py-3.5">
                        <EditButton onClick={() => openEditor({ kind: "valuesMeta" })} />
                      </td>
                    </tr>
                  </tbody>
                </TableWrapper>
                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["#", "Value", "Description", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    {form.values.items.map((item, idx) => (
                      <tr key={item.id || idx} className="align-middle hover:bg-[#F9FCFF]">
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#1D5B8C]">
                          #{idx + 1}
                        </td>
                        <td className="px-4 py-3.5 text-sm font-bold text-[#0F2942]">
                          {item.title}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {item.description}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <EditButton
                              onClick={() => openEditor({ kind: "valueItem", index: idx })}
                            />
                            <DeleteButton
                              disabled={saving}
                              onClick={() => void deleteRepeaterRow("value", idx)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrapper>
              </div>
            )}

            {activeTab === "milestones" && (
              <div className="space-y-4">
                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["Meta", "Title", "Subtitle", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    <tr>
                      <td className="px-4 py-3.5 text-xs font-bold text-[#2B638E]">
                        {form.milestones.badge}
                      </td>
                      <td className="px-4 py-3.5 text-sm font-bold text-[#0F2942]">
                        {form.milestones.title}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {form.milestones.subtitle}
                      </td>
                      <td className="px-4 py-3.5">
                        <EditButton onClick={() => openEditor({ kind: "milestonesMeta" })} />
                      </td>
                    </tr>
                  </tbody>
                </TableWrapper>
                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["Year", "Milestone", "Description", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    {form.milestones.items.map((item, idx) => (
                      <tr key={item.id || idx} className="align-middle hover:bg-[#F9FCFF]">
                        <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#1D5B8C]">
                          {item.year}
                        </td>
                        <td className="px-4 py-3.5 text-sm font-bold text-[#0F2942]">
                          {item.title}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {item.description}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <EditButton
                              onClick={() => openEditor({ kind: "milestoneItem", index: idx })}
                            />
                            <DeleteButton
                              disabled={saving}
                              onClick={() => void deleteRepeaterRow("milestone", idx)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrapper>
              </div>
            )}

            {activeTab === "culture" && (
              <div className="space-y-4">
                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["Meta", "Badge & Title", "Description", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    <tr className="align-middle hover:bg-[#F9FCFF]">
                      <td className="px-4 py-3.5 text-xs font-extrabold text-[#0F2942]">
                        Header
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-mono text-[10px] font-bold text-[#2B638E] uppercase">
                          {form.culture.badge}
                        </div>
                        <div className="mt-1 font-bold text-[#0F2942]">
                          {form.culture.titleStart}{" "}
                          <span className="italic text-[#2B638E]">
                            {form.culture.titleHighlight}
                          </span>
                          {form.culture.titleEnd}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {form.culture.description}
                      </td>
                      <td className="px-4 py-3.5">
                        <EditButton onClick={() => openEditor({ kind: "cultureMeta" })} />
                      </td>
                    </tr>
                  </tbody>
                </TableWrapper>

                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["Slot", "Image", "Alt Text", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    {CULTURE_SLOTS.map(({ slot, label, fallback }) => (
                      <tr key={slot} className="align-middle hover:bg-[#F9FCFF]">
                        <td className="px-4 py-3.5 text-sm font-semibold text-[#0F2942]">
                          {label}
                        </td>
                        <td className="px-4 py-3.5">
                          <Thumb
                            src={form.culture.images[slot].src}
                            fallback={fallback}
                            alt={form.culture.images[slot].alt || label}
                            title={`Culture · ${label}`}
                            onOpenLightbox={setLightbox}
                          />
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {form.culture.images[slot].alt}
                        </td>
                        <td className="px-4 py-3.5">
                          <EditButton
                            onClick={() => openEditor({ kind: "cultureImage", slot })}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrapper>

                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["#", "Emoji", "Highlight Label", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    {form.culture.highlights.map((h, idx) => (
                      <tr key={h.id || idx} className="align-middle hover:bg-[#F9FCFF]">
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#1D5B8C]">
                          #{idx + 1}
                        </td>
                        <td className="px-4 py-3.5 text-base">{h.emoji}</td>
                        <td className="px-4 py-3.5 text-sm font-semibold text-[#0F2942]">
                          {h.label}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <EditButton
                              onClick={() =>
                                openEditor({ kind: "cultureHighlight", index: idx })
                              }
                            />
                            <DeleteButton
                              disabled={saving}
                              onClick={() => void deleteRepeaterRow("highlight", idx)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrapper>
              </div>
            )}

            {activeTab === "cta" && (
              <div className="space-y-4">
                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["Section", "Title & Buttons", "Description", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    <tr className="align-middle hover:bg-[#F9FCFF]">
                      <td className="px-4 py-3.5 text-xs font-extrabold text-[#0F2942]">CTA</td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-mono text-[10px] font-bold text-[#2B638E] uppercase">
                          {form.cta.badge}
                        </div>
                        <div className="mt-1 font-bold text-[#0F2942]">{form.cta.title}</div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span className="rounded-lg bg-[#091A2C] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            {form.cta.primaryButton.label}
                          </span>
                          <span className="rounded-lg border border-[#DCE8F2] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#0F2942]">
                            {form.cta.secondaryButton.label}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-xs px-4 py-3.5 text-xs text-slate-600">
                        {form.cta.description}
                      </td>
                      <td className="px-4 py-3.5">
                        <EditButton onClick={() => openEditor({ kind: "cta" })} />
                      </td>
                    </tr>
                  </tbody>
                </TableWrapper>

                <TableWrapper>
                  <thead>
                    <TableHeadRow cols={["#", "Icon", "Card Title", "Description", "Actions"]} />
                  </thead>
                  <tbody className="divide-y divide-[#E6EFF6] bg-white">
                    {form.cta.cards.map((card, idx) => (
                      <tr key={card.id || idx} className="align-middle hover:bg-[#F9FCFF]">
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#1D5B8C]">
                          #{idx + 1}
                        </td>
                        <td className="px-4 py-3.5">
                          <CtaCardIconBadge icon={card.icon} />
                        </td>
                        <td className="px-4 py-3.5 text-sm font-bold text-[#0F2942]">
                          {card.title}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {card.description}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <EditButton
                              onClick={() => openEditor({ kind: "ctaCard", index: idx })}
                            />
                            <DeleteButton
                              disabled={saving}
                              onClick={() => void deleteRepeaterRow("ctaCard", idx)}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrapper>
              </div>
            )}
          </section>

          {showPreview && (
            <aside className="rounded-3xl border border-[#639CC5]/35 bg-white p-5 shadow-[0_12px_32px_rgba(3,32,61,0.05)] sm:p-6 xl:col-span-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold tracking-wider text-[#2B638E] uppercase">
                  Live Preview · {activeTabMeta.label}
                </span>
              </div>
              <SectionLivePreview
                key={activeTab}
                activeTab={activeTab}
                form={form}
                onOpenLightbox={setLightbox}
              />
            </aside>
          )}
        </div>
      </form>

      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#03203D]/50 p-4 backdrop-blur-[1px]">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#639CC5]/40 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6EFF6] pb-3">
              <h3 className="text-lg font-extrabold text-[#03203D]">
                Edit {activeTabMeta.label}
              </h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded-lg p-1.5 text-[#4C617A] hover:bg-[#EEF5FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {editTarget.kind === "hero" && (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Badge"
                      value={draft.hero.badge}
                      onChange={(v) => setDraft((p) => ({ ...p, hero: { ...p.hero, badge: v } }))}
                    />
                    <Field
                      label="Line One"
                      value={draft.hero.lineOne}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, lineOne: v } }))
                      }
                    />
                    <Field
                      label="Line Two"
                      value={draft.hero.lineTwo}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, lineTwo: v } }))
                      }
                    />
                    <Field
                      label="Highlight Line"
                      value={draft.hero.highlightLine}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, highlightLine: v } }))
                      }
                    />
                  </div>
                  <Field
                    label="Line Four"
                    value={draft.hero.lineFour}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, lineFour: v } }))
                    }
                  />
                  <InlineMediaField
                    label="Hero Image"
                    value={draft.hero.image ?? ""}
                    fallback="/images/about/Collaborate.jpg"
                    uploading={uploadingKey === "hero.image"}
                    onUpload={(file) =>
                      void handleUpload("hero.image", file, (url) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, image: url } }))
                      )
                    }
                    onRemove={() => setDraft((p) => ({ ...p, hero: { ...p.hero, image: "" } }))}
                    onOpenLightbox={setLightbox}
                  />
                  <TextAreaField
                    label="Description"
                    value={draft.hero.description}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, hero: { ...p.hero, description: v } }))
                    }
                  />
                </>
              )}

              {editTarget.kind === "overview" && (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Badge"
                      value={draft.overview.badge}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, overview: { ...p.overview, badge: v } }))
                      }
                    />
                    <Field
                      label="Title"
                      value={draft.overview.title}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, overview: { ...p.overview, title: v } }))
                      }
                    />
                  </div>
                  <InlineMediaField
                    label="Overview Image"
                    value={draft.overview.image}
                    fallback="/images/about/Collaborate.jpg"
                    uploading={uploadingKey === "overview.image"}
                    onUpload={(file) =>
                      void handleUpload("overview.image", file, (url) =>
                        setDraft((p) => ({ ...p, overview: { ...p.overview, image: url } }))
                      )
                    }
                    onRemove={() =>
                      setDraft((p) => ({ ...p, overview: { ...p.overview, image: "" } }))
                    }
                    onOpenLightbox={setLightbox}
                  />
                  <TextAreaField
                    label="Description"
                    value={draft.overview.description}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, overview: { ...p.overview, description: v } }))
                    }
                  />
                </>
              )}

              {editTarget.kind === "goalsSection" && (
                <>
                  <Field
                    label="Alt Text"
                    value={draft.goalsSection.alt}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        goalsSection: { ...p.goalsSection, alt: v },
                      }))
                    }
                  />
                  <InlineMediaField
                    label="Goals Section Image"
                    value={draft.goalsSection.src}
                    fallback="/images/about/Collaborate.jpg"
                    uploading={uploadingKey === "goalsSection.src"}
                    onUpload={(file) =>
                      void handleUpload("goalsSection.src", file, (url) =>
                        setDraft((p) => ({
                          ...p,
                          goalsSection: { ...p.goalsSection, src: url },
                        }))
                      )
                    }
                    onRemove={() =>
                      setDraft((p) => ({
                        ...p,
                        goalsSection: { ...p.goalsSection, src: "" },
                      }))
                    }
                    onOpenLightbox={setLightbox}
                  />
                </>
              )}

              {editTarget.kind === "goal" && draft.goals[editTarget.index] && (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <Field
                        label="Title"
                        value={draft.goals[editTarget.index].title}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            goals: p.goals.map((g, i) =>
                              i === editTarget.index ? { ...g, title: v } : g
                            ),
                          }))
                        }
                      />
                    </div>
                    <label className="block">
                      <span className="block text-[11px] font-bold tracking-wider text-[#4C617A] uppercase">
                        Icon
                      </span>
                      <select
                        value={draft.goals[editTarget.index].icon}
                        onChange={(e) => {
                          const nextIcon: GoalItem["icon"] =
                            e.target.value === "eye" ? "eye" : "target";
                          setDraft((p) => ({
                            ...p,
                            goals: p.goals.map((g, i) =>
                              i === editTarget.index ? { ...g, icon: nextIcon } : g
                            ),
                          }));
                        }}
                        className="mt-1.5 w-full rounded-xl border border-[#639CC5]/40 bg-[#F9FCFF] px-3 py-2 text-sm font-semibold text-[#03203D]"
                      >
                        <option value="target">Target</option>
                        <option value="eye">Eye</option>
                      </select>
                    </label>
                  </div>
                  <TextAreaField
                    label="Description"
                    value={draft.goals[editTarget.index].description}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        goals: p.goals.map((g, i) =>
                          i === editTarget.index ? { ...g, description: v } : g
                        ),
                      }))
                    }
                  />
                </>
              )}

              {editTarget.kind === "valuesMeta" && (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Badge"
                      value={draft.values.badge}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, values: { ...p.values, badge: v } }))
                      }
                    />
                    <Field
                      label="Title"
                      value={draft.values.title}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, values: { ...p.values, title: v } }))
                      }
                    />
                  </div>
                  <TextAreaField
                    label="Subtitle"
                    value={draft.values.subtitle}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, values: { ...p.values, subtitle: v } }))
                    }
                  />
                </>
              )}

              {editTarget.kind === "valueItem" && draft.values.items[editTarget.index] && (
                <>
                  <Field
                    label="Title"
                    value={draft.values.items[editTarget.index].title}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        values: {
                          ...p.values,
                          items: p.values.items.map((it, i) =>
                            i === editTarget.index ? { ...it, title: v } : it
                          ),
                        },
                      }))
                    }
                  />
                  <TextAreaField
                    label="Description"
                    value={draft.values.items[editTarget.index].description}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        values: {
                          ...p.values,
                          items: p.values.items.map((it, i) =>
                            i === editTarget.index ? { ...it, description: v } : it
                          ),
                        },
                      }))
                    }
                  />
                </>
              )}

              {editTarget.kind === "milestonesMeta" && (
                <>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Badge"
                      value={draft.milestones.badge}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          milestones: { ...p.milestones, badge: v },
                        }))
                      }
                    />
                    <Field
                      label="Title"
                      value={draft.milestones.title}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          milestones: { ...p.milestones, title: v },
                        }))
                      }
                    />
                  </div>
                  <TextAreaField
                    label="Subtitle"
                    value={draft.milestones.subtitle}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        milestones: { ...p.milestones, subtitle: v },
                      }))
                    }
                  />
                </>
              )}

              {editTarget.kind === "milestoneItem" &&
                draft.milestones.items[editTarget.index] && (
                  <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <Field
                        label="Year"
                        value={draft.milestones.items[editTarget.index].year}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            milestones: {
                              ...p.milestones,
                              items: p.milestones.items.map((it, i) =>
                                i === editTarget.index ? { ...it, year: v } : it
                              ),
                            },
                          }))
                        }
                      />
                      <div className="sm:col-span-2">
                        <Field
                          label="Title"
                          value={draft.milestones.items[editTarget.index].title}
                          onChange={(v) =>
                            setDraft((p) => ({
                              ...p,
                              milestones: {
                                ...p.milestones,
                                items: p.milestones.items.map((it, i) =>
                                  i === editTarget.index ? { ...it, title: v } : it
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                    <TextAreaField
                      label="Description"
                      value={draft.milestones.items[editTarget.index].description}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          milestones: {
                            ...p.milestones,
                            items: p.milestones.items.map((it, i) =>
                              i === editTarget.index ? { ...it, description: v } : it
                            ),
                          },
                        }))
                      }
                    />
                  </>
                )}

              {editTarget.kind === "cultureMeta" && (
                <>
                  <Field
                    label="Badge"
                    value={draft.culture.badge}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, culture: { ...p.culture, badge: v } }))
                    }
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Field
                      label="Title Start"
                      value={draft.culture.titleStart}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          culture: { ...p.culture, titleStart: v },
                        }))
                      }
                    />
                    <Field
                      label="Highlight"
                      value={draft.culture.titleHighlight}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          culture: { ...p.culture, titleHighlight: v },
                        }))
                      }
                    />
                    <Field
                      label="Title End"
                      value={draft.culture.titleEnd}
                      onChange={(v) =>
                        setDraft((p) => ({ ...p, culture: { ...p.culture, titleEnd: v } }))
                      }
                    />
                  </div>
                  <TextAreaField
                    label="Description"
                    value={draft.culture.description}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, culture: { ...p.culture, description: v } }))
                    }
                  />
                </>
              )}

              {editTarget.kind === "cultureImage" && (
                <>
                  <Field
                    label="Alt Text"
                    value={draft.culture.images[editTarget.slot].alt}
                    onChange={(v) =>
                      setDraft((p) => ({
                        ...p,
                        culture: {
                          ...p.culture,
                          images: {
                            ...p.culture.images,
                            [editTarget.slot]: {
                              ...p.culture.images[editTarget.slot],
                              alt: v,
                            },
                          },
                        },
                      }))
                    }
                  />
                  <InlineMediaField
                    label="Culture Image"
                    value={draft.culture.images[editTarget.slot].src}
                    fallback={
                      CULTURE_SLOTS.find((s) => s.slot === editTarget.slot)?.fallback ??
                      "/images/about/engineer.jpg"
                    }
                    uploading={uploadingKey === `culture.${editTarget.slot}`}
                    onUpload={(file) =>
                      void handleUpload(`culture.${editTarget.slot}`, file, (url) =>
                        setDraft((p) => ({
                          ...p,
                          culture: {
                            ...p.culture,
                            images: {
                              ...p.culture.images,
                              [editTarget.slot]: {
                                ...p.culture.images[editTarget.slot],
                                src: url,
                              },
                            },
                          },
                        }))
                      )
                    }
                    onRemove={() =>
                      setDraft((p) => ({
                        ...p,
                        culture: {
                          ...p.culture,
                          images: {
                            ...p.culture.images,
                            [editTarget.slot]: {
                              ...p.culture.images[editTarget.slot],
                              src: "",
                            },
                          },
                        },
                      }))
                    }
                    onOpenLightbox={setLightbox}
                  />
                </>
              )}

              {editTarget.kind === "cultureHighlight" &&
                draft.culture.highlights[editTarget.index] && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <Field
                      label="Emoji"
                      value={draft.culture.highlights[editTarget.index].emoji}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          culture: {
                            ...p.culture,
                            highlights: p.culture.highlights.map((h, i) =>
                              i === editTarget.index ? { ...h, emoji: v } : h
                            ),
                          },
                        }))
                      }
                    />
                    <div className="sm:col-span-3">
                      <Field
                        label="Label"
                        value={draft.culture.highlights[editTarget.index].label}
                        onChange={(v) =>
                          setDraft((p) => ({
                            ...p,
                            culture: {
                              ...p.culture,
                              highlights: p.culture.highlights.map((h, i) =>
                                i === editTarget.index ? { ...h, label: v } : h
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                )}

              {editTarget.kind === "cta" && (
                <>
                  <Field
                    label="Badge"
                    value={draft.cta.badge}
                    onChange={(v) => setDraft((p) => ({ ...p, cta: { ...p.cta, badge: v } }))}
                  />
                  <Field
                    label="Title"
                    value={draft.cta.title}
                    onChange={(v) => setDraft((p) => ({ ...p, cta: { ...p.cta, title: v } }))}
                  />
                  <TextAreaField
                    label="Description"
                    value={draft.cta.description}
                    onChange={(v) =>
                      setDraft((p) => ({ ...p, cta: { ...p.cta, description: v } }))
                    }
                  />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Field
                      label="Primary Button"
                      value={draft.cta.primaryButton.label}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          cta: {
                            ...p.cta,
                            primaryButton: { ...p.cta.primaryButton, label: v },
                          },
                        }))
                      }
                    />
                    <Field
                      label="Secondary Button"
                      value={draft.cta.secondaryButton.label}
                      onChange={(v) =>
                        setDraft((p) => ({
                          ...p,
                          cta: {
                            ...p.cta,
                            secondaryButton: { ...p.cta.secondaryButton, label: v },
                          },
                        }))
                      }
                    />
                  </div>
                </>
              )}

              {editTarget.kind === "ctaCard" && activeCtaCard && (
                <>
                  <label className="block">
                    <span className="block text-[11px] font-bold tracking-wider text-[#4C617A] uppercase">
                      Icon
                    </span>
                    <select
                      value={activeCtaCard.icon}
                      onChange={(e) => {
                        const nextIcon = normalizeCtaIcon(e.target.value);
                        const idx = editTarget.index;
                        setDraft((p) => {
                          const nextCards = p.cta.cards.map((c, i) =>
                            i === idx ? { ...c, icon: nextIcon } : c
                          );
                          return {
                            ...p,
                            cta: { ...p.cta, cards: nextCards, highlights: nextCards },
                          };
                        });
                      }}
                      className="mt-1.5 w-full rounded-xl border border-[#639CC5]/40 bg-[#F9FCFF] px-3.5 py-2 text-sm font-semibold text-[#03203D]"
                    >
                      <option value="lightbulb">Lightbulb</option>
                      <option value="user">User</option>
                      <option value="settings">Settings</option>
                    </select>
                  </label>
                  <Field
                    label="Card Title"
                    value={activeCtaCard.title}
                    onChange={(v) => {
                      const idx = editTarget.index;
                      setDraft((p) => {
                        const nextCards = p.cta.cards.map((c, i) =>
                          i === idx ? { ...c, title: v } : c
                        );
                        return {
                          ...p,
                          cta: { ...p.cta, cards: nextCards, highlights: nextCards },
                        };
                      });
                    }}
                  />
                  <TextAreaField
                    label="Description"
                    value={activeCtaCard.description}
                    onChange={(v) => {
                      const idx = editTarget.index;
                      setDraft((p) => {
                        const nextCards = p.cta.cards.map((c, i) =>
                          i === idx ? { ...c, description: v } : c
                        );
                        return {
                          ...p,
                          cta: { ...p.cta, cards: nextCards, highlights: nextCards },
                        };
                      });
                    }}
                  />
                </>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#E6EFF6] pt-4">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded-xl border border-[#639CC5]/35 bg-white px-4 py-2 text-xs font-bold text-[#03203D] hover:bg-[#EEF5FC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyModalChanges}
                className="rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-4 py-2 text-xs font-bold text-white hover:opacity-95"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <ImageLightboxModal media={lightbox} onClose={() => setLightbox(null)} />
    </div>
  );
}