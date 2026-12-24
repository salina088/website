"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Info,
  LayoutTemplate,
  MessageSquareQuote,
  PanelBottom,
  RotateCcw,
  Save,
  X,
  XCircle,
} from "lucide-react";
import {
  DEFAULT_HERO,
  useAdmin,
  type ContentKey,
  type HeroContent,
  type HomePageCmsPayload,
} from "../../../../components/admin/context";
import { AboutTab } from "./AboutTab";
import {
  ExpertiseTab,
  type ExpertiseSectionDraft,
  type ExpertiseTrackDraft,
} from "./ExpertiseTab";
import { FooterTab } from "./FooterTab";
import { HeroTab } from "./HeroTab";
import { ImageLightbox } from "./ImageLightbox";
import { PartnersTab } from "./PartnersTab";
import {
  extractCmsPayload,
  normalizeHero,
  primaryBtnCls,
  readCmsFormOpen,
  topicHighlightCls,
  writeCmsFormOpen,
  type HeroDraft,
  type LightboxImage,
  type SectionTab,
} from "./shared";
import { TestimonialsTab } from "./TestimonialsTab";

type PublishObjectResult = {
  ok?: boolean;
  error?: string;
  message?: string;
};

type PublishResult = boolean | PublishObjectResult | null | undefined;

type PartnersDraft = HomePageCmsPayload["partners"] & {
  subtitle?: string;
  ctaLabel?: string;
};

type AdminContextShape = ReturnType<typeof useAdmin> & {
  homePage?: Partial<HomePageCmsPayload> | null;
  homePageCms?: Partial<HomePageCmsPayload> | null;
  hero?: Partial<HeroContent> | null;
  isLoadingContent?: boolean;
  publishContent: (key: ContentKey, payload: unknown) => Promise<PublishResult>;
};

interface ToastItem {
  id: number;
  type: "ok" | "err";
  title: string;
  text: string;
}

interface RevisionEntry {
  id: string;
  savedAt: number;
  payload: HomePageCmsPayload;
}

const TOAST_DURATION_MS = 3500;
const REVISION_STORAGE_KEY = "synthbit_home_cms_revisions_v1";
const MAX_REVISIONS = 15;

const TABS: {
  id: SectionTab;
  label: string;
  num: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "hero", label: "Hero", num: "01", icon: LayoutTemplate },
  { id: "partners", label: "Partners", num: "02", icon: Award },
  { id: "expertise", label: "Expertise", num: "03", icon: Briefcase },
  { id: "about", label: "About", num: "04", icon: Info },
  { id: "testimonials", label: "Testimonials", num: "05", icon: MessageSquareQuote },
  { id: "footer", label: "Footer", num: "06", icon: PanelBottom },
];

const FALLBACK_PARTNERS: Partial<PartnersDraft> = {
  eyebrow: "TRUSTED PARTNERS",
  heading: "Built With Our",
  highlightText: "Partners",
  subtitle:
    "Organizations and teams that rely on SynthBit for dependable systems, clear workflows, and lasting tools.",
  ctaLabel: "Partner",
  items: [],
};

const FALLBACK_EXPERTISE: ExpertiseSectionDraft = {
  eyebrow: "WHAT WE DO TOGETHER",
  heading: "Built For How",
  highlightText: "Real Teams Work",
  subtitle:
    "Clean systems, thoughtful visuals, and steady support that make everyday work feel effortless.",
  ctaLabel: "View All Services",
  ctaHref: "/services",
  trackCtaLabel: "EXPLORE TRACK",
  tracks: [],
};

const FALLBACK_ABOUT: Partial<HomePageCmsPayload["about"]> = {
  heading: "Built for Teams That",
  highlightText: "Ship Every Day",
  paragraphOne:
    "SynthBit Group Pvt. Ltd. partners with organizations to design, build, and maintain dependable software platforms.",
  paragraphTwo:
    "From architecture and UI systems to cloud deployments, every release is structured for clarity and longevity.",
  imageUrl: "/images/about-team.jpg",
};

const FALLBACK_TESTIMONIALS: Partial<HomePageCmsPayload["testimonials"]> = {
  reviews: [],
};

const FALLBACK_FOOTER: Partial<HomePageCmsPayload["footer"]> = {
  logoUrl: "/images/logo.png",
  logoAlt: "SynthBit Group Pvt. Ltd.",
  tagline: "Engineering dependable software, cloud systems, and digital products.",
  email: "hello@synthbit.com",
  phone: "",
  address: "",
  copyrightOwner: "SynthBit Group Pvt. Ltd.",
  copyrightText: "",
  pages: [],
  services: [],
};

function clonePayload<T>(value: T): T {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

function normalizePartners(raw?: Partial<PartnersDraft> | null): PartnersDraft {
  const merged = {
    ...(FALLBACK_PARTNERS as PartnersDraft),
    ...(raw ?? {}),
    items: clonePayload(
      (raw?.items ?? FALLBACK_PARTNERS.items ?? []) as HomePageCmsPayload["partners"]["items"]
    ),
  };
  return {
    ...merged,
    eyebrow: merged.eyebrow ?? FALLBACK_PARTNERS.eyebrow ?? "TRUSTED PARTNERS",
    heading: merged.heading ?? FALLBACK_PARTNERS.heading ?? "Built With Our",
    highlightText: merged.highlightText ?? FALLBACK_PARTNERS.highlightText ?? "Partners",
    subtitle:
      merged.subtitle ??
      FALLBACK_PARTNERS.subtitle ??
      "Organizations and teams that rely on SynthBit for dependable systems, clear workflows, and lasting tools.",
    ctaLabel: merged.ctaLabel ?? FALLBACK_PARTNERS.ctaLabel ?? "Partner",
  };
}

function normalizeExpertise(
  raw?: Partial<ExpertiseSectionDraft> | null
): ExpertiseSectionDraft {
  const rawTracks = Array.isArray(raw?.tracks) ? raw.tracks : [];
  const normalizedTracks: ExpertiseTrackDraft[] = rawTracks.map((track, idx) => {
    const code = String(track.code || track.num || idx + 1).padStart(2, "0");
    const pills = Array.isArray(track.pills)
      ? [...track.pills]
      : Array.isArray(track.highlights)
        ? [...track.highlights]
        : [];
    const subtitle = track.shortSubtitle ?? track.shortSummary ?? "";
    return {
      ...track,
      id: track.id || `${code}-${idx}`,
      num: code,
      code,
      badge: track.badge || "TRACK",
      href: track.href || "/services",
      title: track.title || "",
      shortSubtitle: subtitle,
      shortSummary: subtitle,
      description: track.description || "",
      pills,
      highlights: pills,
      image: track.image || "",
      ctaLabel: track.ctaLabel || raw?.trackCtaLabel || "EXPLORE TRACK",
    };
  });

  return {
    eyebrow: raw?.eyebrow ?? FALLBACK_EXPERTISE.eyebrow,
    heading: raw?.heading ?? FALLBACK_EXPERTISE.heading,
    highlightText: raw?.highlightText ?? FALLBACK_EXPERTISE.highlightText,
    subtitle: raw?.subtitle ?? FALLBACK_EXPERTISE.subtitle,
    ctaLabel: raw?.ctaLabel ?? FALLBACK_EXPERTISE.ctaLabel,
    ctaHref: raw?.ctaHref ?? FALLBACK_EXPERTISE.ctaHref,
    trackCtaLabel: raw?.trackCtaLabel ?? FALLBACK_EXPERTISE.trackCtaLabel,
    tracks: clonePayload(normalizedTracks),
  };
}

function normalizeAbout(
  raw?: Partial<HomePageCmsPayload["about"]> | null
): HomePageCmsPayload["about"] {
  return {
    ...(FALLBACK_ABOUT as HomePageCmsPayload["about"]),
    ...(raw ?? {}),
  };
}

function normalizeTestimonials(
  raw?: Partial<HomePageCmsPayload["testimonials"]> | null
): HomePageCmsPayload["testimonials"] {
  return {
    ...(FALLBACK_TESTIMONIALS as HomePageCmsPayload["testimonials"]),
    ...(raw ?? {}),
    reviews: clonePayload(
      (raw?.reviews ??
        FALLBACK_TESTIMONIALS.reviews ??
        []) as HomePageCmsPayload["testimonials"]["reviews"]
    ),
  };
}

function normalizeFooter(
  raw?: Partial<HomePageCmsPayload["footer"]> | null
): HomePageCmsPayload["footer"] {
  const pages = Array.isArray(raw?.pages)
    ? raw.pages.map((p) => ({ ...p }))
    : clonePayload(
        (FALLBACK_FOOTER.pages ?? []) as HomePageCmsPayload["footer"]["pages"]
      );
  const services = Array.isArray(raw?.services)
    ? raw.services.map((s) => ({ ...s }))
    : clonePayload(
        (FALLBACK_FOOTER.services ?? []) as HomePageCmsPayload["footer"]["services"]
      );

  return {
    ...(FALLBACK_FOOTER as HomePageCmsPayload["footer"]),
    ...(raw ?? {}),
    pages,
    services,
  };
}

function buildNormalizedPayload(
  source: Partial<HomePageCmsPayload>
): HomePageCmsPayload {
  const normalizedHero = normalizeHero(
    source.hero
  ) as HomePageCmsPayload["hero"];
  const normalizedPartners = normalizePartners(
    source.partners as Partial<PartnersDraft>
  );
  const normalizedExpertise = normalizeExpertise(
    source.expertise as Partial<ExpertiseSectionDraft>
  );
  const normalizedAbout = normalizeAbout(source.about);
  const normalizedTestimonials = normalizeTestimonials(source.testimonials);
  const normalizedFooter = normalizeFooter(source.footer);

  return {
    hero: clonePayload(normalizedHero),
    partners: clonePayload(normalizedPartners) as HomePageCmsPayload["partners"],
    expertise: clonePayload(
      normalizedExpertise
    ) as unknown as HomePageCmsPayload["expertise"],
    about: clonePayload(normalizedAbout),
    testimonials: clonePayload(normalizedTestimonials),
    footer: clonePayload(normalizedFooter),
  };
}

function payloadsEqual(a: HomePageCmsPayload, b: HomePageCmsPayload): boolean {
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

function loadSavedRevisions(): RevisionEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(REVISION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is RevisionEntry =>
        entry &&
        typeof entry === "object" &&
        typeof entry.id === "string" &&
        entry.payload &&
        typeof entry.payload === "object"
    );
  } catch {
    return [];
  }
}

function persistRevisions(entries: RevisionEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      REVISION_STORAGE_KEY,
      JSON.stringify(entries.slice(-MAX_REVISIONS))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export default function AdminHomeCmsPage() {
  const admin = useAdmin() as AdminContextShape;
  const {
    publishContent,
    refreshAll,
    setHomePage,
    setHero: setContextHero,
    saving: contextSaving,
    isLoadingContent = false,
  } = admin;

  const cmsSource = useMemo<Partial<HomePageCmsPayload>>(
    () => ({
      ...(admin.homePageCms ?? {}),
      ...(admin.homePage ?? {}),
      hero: {
        ...DEFAULT_HERO,
        ...(admin.hero ?? {}),
        ...(admin.homePageCms?.hero ?? {}),
        ...(admin.homePage?.hero ?? {}),
      },
    }),
    [admin.hero, admin.homePage, admin.homePageCms]
  );

  const [tab, setTab] = useState<SectionTab>("hero");
  const [heroEditing, setHeroEditing] = useState(() =>
    readCmsFormOpen("hero", true)
  );
  const [aboutEditing, setAboutEditing] = useState(() =>
    readCmsFormOpen("about", true)
  );

  const handleHeroEditingChange = useCallback((next: boolean) => {
    setHeroEditing(next);
    writeCmsFormOpen("hero", next);
  }, []);

  const handleAboutEditingChange = useCallback((next: boolean) => {
    setAboutEditing(next);
    writeCmsFormOpen("about", next);
  }, []);

  const initialPayload = useMemo(
    () => buildNormalizedPayload(cmsSource),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [hero, setHero] = useState<HeroDraft>(() =>
    clonePayload(initialPayload.hero)
  );
  const [partners, setPartners] = useState<PartnersDraft>(() =>
    clonePayload(initialPayload.partners)
  );
  const [expertise, setExpertise] = useState<ExpertiseSectionDraft>(() =>
    normalizeExpertise(
      initialPayload.expertise as Partial<ExpertiseSectionDraft>
    )
  );
  const [about, setAbout] = useState(() => clonePayload(initialPayload.about));
  const [testimonials, setTestimonials] = useState(() =>
    clonePayload(initialPayload.testimonials)
  );
  const [footer, setFooter] = useState(() => clonePayload(initialPayload.footer));

  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [revisionCount, setRevisionCount] = useState<number>(() =>
    loadSavedRevisions().length
  );

  const timersRef = useRef<Record<number, ReturnType<typeof setTimeout>>>({});
  const opSeqRef = useRef(0);
  const lastPublishedRef = useRef<HomePageCmsPayload | null>(null);
  const revisionsRef = useRef<RevisionEntry[]>(loadSavedRevisions());
  const skipNextCmsSyncRef = useRef(false);

  const applyPayloadToState = useCallback((payload: HomePageCmsPayload) => {
    const clean = buildNormalizedPayload(payload);
    setHero(clonePayload(clean.hero));
    setPartners(clonePayload(clean.partners));
    setExpertise(
      normalizeExpertise(clean.expertise as Partial<ExpertiseSectionDraft>)
    );
    setAbout(clonePayload(clean.about));
    setTestimonials(clonePayload(clean.testimonials));
    setFooter(clonePayload(clean.footer));
    return clean;
  }, []);

  const pushRevisionSnapshot = useCallback((snapshot: HomePageCmsPayload) => {
    const clean = buildNormalizedPayload(snapshot);
    const list = revisionsRef.current;
    const top = list[list.length - 1];
    if (top && payloadsEqual(top.payload, clean)) {
      return;
    }
    const next: RevisionEntry[] = [
      ...list,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        savedAt: Date.now(),
        payload: clonePayload(clean),
      },
    ].slice(-MAX_REVISIONS);
    revisionsRef.current = next;
    persistRevisions(next);
    setRevisionCount(next.length);
  }, []);

  const popPreviousRevision = useCallback(
    (current: HomePageCmsPayload): RevisionEntry | null => {
      const list = [...revisionsRef.current];
      while (list.length > 0) {
        const candidate = list.pop()!;
        if (!payloadsEqual(candidate.payload, current)) {
          revisionsRef.current = list;
          persistRevisions(list);
          setRevisionCount(list.length);
          return candidate;
        }
      }
      revisionsRef.current = list;
      persistRevisions(list);
      setRevisionCount(list.length);
      return null;
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    const timers = timersRef.current;
    if (timers && timers[id]) {
      clearTimeout(timers[id]);
      delete timers[id];
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (fb: { type: "ok" | "err"; text: string; title?: string } | null) => {
      if (!fb) return;
      const id = Date.now() + Math.floor(Math.random() * 1000);
      const item: ToastItem = {
        id,
        type: fb.type,
        title: fb.title ?? (fb.type === "ok" ? "Success" : "Error"),
        text: fb.text,
      };
      setToasts((prev) => [...prev.slice(-1), item]);
      const timer = setTimeout(() => {
        dismissToast(id);
      }, TOAST_DURATION_MS);
      timersRef.current[id] = timer;
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      if (!timers) return;
      Object.keys(timers).forEach((key) => {
        const id = Number(key);
        clearTimeout(timers[id]);
        delete timers[id];
      });
    };
  }, []);

  useEffect(() => {
    if (skipNextCmsSyncRef.current) {
      skipNextCmsSyncRef.current = false;
      return;
    }
    const normalized = buildNormalizedPayload(cmsSource);
    if (!lastPublishedRef.current) {
      lastPublishedRef.current = clonePayload(normalized);
      applyPayloadToState(normalized);
      pushRevisionSnapshot(normalized);
    }
  }, [applyPayloadToState, cmsSource, pushRevisionSnapshot]);

  const getCurrentDraftPayload = useCallback((): HomePageCmsPayload => {
    return buildNormalizedPayload({
      hero: hero as HomePageCmsPayload["hero"],
      partners: partners as HomePageCmsPayload["partners"],
      expertise: expertise as unknown as HomePageCmsPayload["expertise"],
      about,
      testimonials,
      footer,
    });
  }, [about, expertise, footer, hero, partners, testimonials]);

  async function publishPayloadToBackend(
    payload: HomePageCmsPayload
  ): Promise<{ ok: boolean; error: string }> {
    const result: unknown = await publishContent("home-page", payload);
    const objResult =
      result && typeof result === "object"
        ? (result as PublishObjectResult)
        : null;
    const ok = typeof result === "boolean" ? result : Boolean(objResult?.ok);
    const error =
      objResult?.error ||
      objResult?.message ||
      "Failed to publish Home Page CMS.";
    return { ok, error };
  }

  async function handleReset() {
    const seq = ++opSeqRef.current;
    setResetting(true);
    skipNextCmsSyncRef.current = true;

    try {
      const currentDraft = getCurrentDraftPayload();

      let serverPayload: HomePageCmsPayload | null = null;
      try {
        const res = await fetch(
          `/api/admin/content?key=home-page&_t=${Date.now()}`,
          {
            credentials: "include",
            cache: "no-store",
            headers: {
              "Cache-Control": "no-cache, no-store, must-revalidate",
              Pragma: "no-cache",
            },
          }
        );
        if (res.ok) {
          const json = await res.json().catch(() => null);
          const extracted = extractCmsPayload<Partial<HomePageCmsPayload>>(json);
          if (extracted) {
            serverPayload = buildNormalizedPayload(extracted);
          }
        }
      } catch {
        // Offline / fallback to local snapshot
      }

      if (seq !== opSeqRef.current) return;

      const publishedAnchor =
        serverPayload ?? lastPublishedRef.current ?? currentDraft;

      if (!payloadsEqual(currentDraft, publishedAnchor)) {
        const restored = applyPayloadToState(publishedAnchor);
        lastPublishedRef.current = clonePayload(restored);
        setHomePage(clonePayload(restored));
        setContextHero(clonePayload(restored.hero));
        pushToast({
          type: "ok",
          title: "Draft Reset",
          text: "Discarded unsaved edits and restored published state.",
        });
        return;
      }

      const prevRevision = popPreviousRevision(publishedAnchor);
      if (!prevRevision) {
        pushToast({
          type: "err",
          title: "Nothing to Undo",
          text: "No earlier published revision is saved yet.",
        });
        return;
      }

      const rollbackPayload = buildNormalizedPayload(prevRevision.payload);
      applyPayloadToState(rollbackPayload);

      const pub = await publishPayloadToBackend(rollbackPayload);
      if (seq !== opSeqRef.current) return;

      if (!pub.ok) {
        pushToast({
          type: "err",
          title: "Rollback Failed",
          text: pub.error,
        });
        return;
      }

      lastPublishedRef.current = clonePayload(rollbackPayload);
      setHomePage(clonePayload(rollbackPayload));
      setContextHero(clonePayload(rollbackPayload.hero));

      skipNextCmsSyncRef.current = true;
      await refreshAll();

      if (seq !== opSeqRef.current) return;
      pushToast({
        type: "ok",
        title: "Reverted & Published",
        text: "Rolled back all Home CMS sections to the previous version and updated MongoDB.",
      });
    } finally {
      if (seq === opSeqRef.current) {
        setResetting(false);
      }
    }
  }

  async function handlePublishAll() {
    const seq = ++opSeqRef.current;
    setSaving(true);
    try {
      const payloadToPublish = getCurrentDraftPayload();

      const baselineToSave = lastPublishedRef.current
        ? clonePayload(lastPublishedRef.current)
        : null;

      const pub = await publishPayloadToBackend(payloadToPublish);
      if (seq !== opSeqRef.current) return;

      if (pub.ok) {
        if (baselineToSave && !payloadsEqual(baselineToSave, payloadToPublish)) {
          pushRevisionSnapshot(baselineToSave);
        }
        const cleanPublished = clonePayload(payloadToPublish);
        lastPublishedRef.current = cleanPublished;
        skipNextCmsSyncRef.current = true;
        setHomePage(clonePayload(cleanPublished));
        setContextHero(clonePayload(cleanPublished.hero));
        pushToast({
          type: "ok",
          title: "Success",
          text: "Published Home Page CMS to MongoDB.",
        });
      } else {
        pushToast({
          type: "err",
          title: "Error",
          text: pub.error,
        });
      }
    } finally {
      if (seq === opSeqRef.current) {
        setSaving(false);
      }
    }
  }

  const isBusy =
    saving ||
    resetting ||
    contextSaving ||
    isLoadingContent ||
    uploadingTarget !== null;

  return (
    <div className="space-y-6">
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-5 right-5 z-50 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2.5 pointer-events-none"
        >
          {toasts.map((toast) => {
            const isOk = toast.type === "ok";
            return (
              <div
                key={toast.id}
                role="status"
                className={`pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3.5 shadow-lg border transition-all duration-200 ${
                  isOk
                    ? "bg-[#BDF2C2] border-[#8EE398] text-[#113A1A]"
                    : "bg-[#FFC2C2] border-[#F79A9A] text-[#4A1111]"
                }`}
              >
                {isOk ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#195E29]" />
                ) : (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#8F1D1D]" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-extrabold leading-tight">
                    {toast.title}
                  </div>
                  <p className="mt-0.5 text-xs font-semibold leading-snug opacity-90">
                    {toast.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  aria-label="Dismiss notification"
                  className="rounded-lg p-1 opacity-75 hover:bg-black/10 hover:opacity-100 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <section className="rounded-[28px] border border-[#639CC5]/40 bg-gradient-to-br from-white via-[#F6FAFE] to-[#E6EFF8] p-6 shadow-[0_18px_42px_-28px_rgba(3,32,61,0.3)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-[#03203D]">
                <span className={topicHighlightCls}>Home Page Studio</span>
              </h1>
              <span className="rounded-full border border-[#639CC5]/45 bg-white px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#1B4F7C]">
                home-page
              </span>
            </div>
            <p className="mt-2 text-xs sm:text-sm font-semibold text-[#1B4F7C]">
              Select a section below, manage items, and publish to MongoDB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/45 bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#03203D] hover:bg-[#EEF5FC] transition"
            >
              <span>Preview</span>
              <ExternalLink className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={isBusy}
              title="Discard unsaved edits, or roll back & publish previous revision"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#639CC5]/45 bg-white px-4 py-2.5 text-xs sm:text-sm font-extrabold text-[#03203D] hover:bg-[#EEF5FC] disabled:opacity-50 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>
                {resetting
                  ? "Resetting…"
                  : revisionCount > 1
                    ? `Reset (${revisionCount - 1})`
                    : "Reset"}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handlePublishAll()}
              disabled={isBusy}
              className={`${primaryBtnCls} disabled:opacity-50`}
            >
              <Save className="w-4 h-4" />
              <span>{saving || contextSaving ? "Publishing…" : "Publish All"}</span>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#639CC5]/25 pt-4">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#1B4F7C] via-[#346E9C] to-[#639CC5] text-white shadow-[0_8px_20px_-10px_rgba(27,79,124,0.65)]"
                    : "border border-[#639CC5]/35 bg-white text-[#03203D] hover:bg-[#EEF5FC]"
                }`}
              >
                <span className="font-mono text-[11px] opacity-80">
                  {item.num}
                </span>
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {tab === "hero" && (
        <HeroTab
          hero={hero}
          onChange={(nextHero) => setHero(normalizeHero(nextHero))}
          editing={heroEditing}
          onEditingChange={handleHeroEditingChange}
        />
      )}
      {tab === "partners" && (
        <PartnersTab
          data={partners as HomePageCmsPayload["partners"]}
          onChange={(next) =>
            setPartners(normalizePartners(next as Partial<PartnersDraft>))
          }
          uploadingTarget={uploadingTarget}
          setUploadingTarget={setUploadingTarget}
          setFeedback={pushToast}
          onInspectImage={setLightboxImage}
        />
      )}
      {tab === "expertise" && (
        <ExpertiseTab
          data={expertise}
          onChange={(next) => setExpertise(normalizeExpertise(next))}
          uploadingTarget={uploadingTarget}
          setUploadingTarget={setUploadingTarget}
          setFeedback={pushToast}
          onInspectImage={setLightboxImage}
        />
      )}
      {tab === "about" && (
        <AboutTab
          data={about}
          onChange={setAbout}
          editing={aboutEditing}
          onEditingChange={handleAboutEditingChange}
          uploadingTarget={uploadingTarget}
          setUploadingTarget={setUploadingTarget}
          setFeedback={pushToast}
          onInspectImage={setLightboxImage}
        />
      )}
      {tab === "testimonials" && (
        <TestimonialsTab data={testimonials} onChange={setTestimonials} />
      )}
      {tab === "footer" && (
        <FooterTab
          data={footer}
          onChange={setFooter}
          uploadingTarget={uploadingTarget}
          setUploadingTarget={setUploadingTarget}
          setFeedback={pushToast}
          onInspectImage={setLightboxImage}
        />
      )}

      <ImageLightbox
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />
    </div>
  );
}