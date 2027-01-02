"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Award,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Flag,
  Layers,
  Lightbulb,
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

type AboutTabId =
  | "hero"
  | "overview"
  | "values"
  | "milestones"
  | "culture"
  | "cta";

export type CtaCardIcon = "lightbulb" | "user" | "settings";

export interface AboutCtaCard {
  id: string;
  icon: CtaCardIcon;
  title: string;
  description: string;
}

export interface AboutHighlightCard {
  id: string;
  title: string;
  description: string;
}

export interface AboutValueCard {
  id: string;
  title: string;
  description: string;
}

export interface AboutMilestoneItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface AboutCulturePoint {
  id: string;
  emoji: string;
  text: string;
}

export interface AboutPageContent {
  hero: {
    badge: string;
    headline: string;
    highlightText: string;
    description: string;
    images: [string, string, string];
    highlights: AboutHighlightCard[];
  };
  overview: {
    badge: string;
    headline: string;
    description: string;
    image: string;
    visionTitle: string;
    visionDescription: string;
    missionTitle: string;
    missionDescription: string;
  };
  values: {
    badge: string;
    headline: string;
    subtitle: string;
    items: AboutValueCard[];
  };
  milestones: {
    badge: string;
    headline: string;
    subtitle: string;
    items: AboutMilestoneItem[];
  };
  culture: {
    badge: string;
    headline: string;
    highlightText: string;
    description: string;
    images: [string, string, string];
    points: AboutCulturePoint[];
  };
  cta: {
    badge: string;
    headline: string;
    description: string;
    primaryLabel: string;
    secondaryLabel: string;
    cards: AboutCtaCard[];
  };
}

const DEFAULT_CTA_CARDS: AboutCtaCard[] = [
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

const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  hero: {
    badge: "ABOUT SYNTHBIT",
    headline: "Our Innovation Hub for",
    highlightText: "Digital Transformation.",
    description:
      "Syntbit Technology Pvt. Ltd. is a technology company delivering innovative IT services, custom software development, AI integration, and digital solutions.",
    images: ["", "", ""],
    highlights: [
      {
        id: "hl-1",
        title: "Innovation First",
        description: "We turn bold ideas into scalable technology solutions.",
      },
      {
        id: "hl-2",
        title: "Client Focused",
        description: "Your goals, success and satisfaction are our priority.",
      },
      {
        id: "hl-3",
        title: "End-to-End Solutions",
        description: "From strategy to deployment, we've got you covered.",
      },
    ],
  },
  overview: {
    badge: "WHO WE ARE",
    headline: "Building Technology for a Smarter Tomorrow.",
    description:
      "Syntbit Technology Pvt. Ltd. is a team of passionate engineers, designers, and problem-solvers committed to reliable digital solutions.",
    image: "",
    visionTitle: "Our Vision",
    visionDescription:
      "To be a leading global technology partner, recognized for innovation, excellence, and positive impact.",
    missionTitle: "Our Mission",
    missionDescription:
      "To deliver innovative, reliable, and scalable technology solutions that create real value.",
  },
  values: {
    badge: "WHAT DRIVES US",
    headline: "Our Core Values",
    subtitle:
      "The principles that guide everything we do and every decision we make.",
    items: [
      {
        id: "val-1",
        title: "Innovation",
        description: "We push boundaries with modern engineering.",
      },
      {
        id: "val-2",
        title: "Integrity",
        description: "Transparent and ethical partnerships.",
      },
      {
        id: "val-3",
        title: "Security",
        description: "Data and systems protected by design.",
      },
      {
        id: "val-4",
        title: "Collaboration",
        description: "Shared ownership at every step.",
      },
    ],
  },
  milestones: {
    badge: "OUR JOURNEY",
    headline: "Key Milestones",
    subtitle: "A timeline of our growth and achievements.",
    items: [
      {
        id: "ms-1",
        year: "2024",
        title: "Company Founded",
        description: "Established to transform digital experiences.",
      },
      {
        id: "ms-2",
        year: "2025",
        title: "First Major Client",
        description: "Delivered end-to-end platform architecture.",
      },
      {
        id: "ms-3",
        year: "2025",
        title: "Global Expansion",
        description:
          "Opened offices in Europe and Asia to serve international clients.",
      },
      {
        id: "ms-4",
        year: "2025",
        title: "Industry Recognition",
        description:
          "Named 'Best Software Development Company' by Tech Weekly.",
      },
    ],
  },
  culture: {
    badge: "OUR CULTURE",
    headline: "Crafted by",
    highlightText: "Builders, Built for What Comes Next",
    description:
      "Great software starts with trust, open collaboration, and deep engineering discipline.",
    images: ["", "", ""],
    points: [
      { id: "cp-1", emoji: "🏆", text: "Excellence in everything we do" },
      {
        id: "cp-2",
        emoji: "🤝",
        text: "Collaborative & supportive environment",
      },
      { id: "cp-3", emoji: "🚀", text: "Ownership & continuous learning" },
      { id: "cp-4", emoji: "🔒", text: "Security & quality by default" },
    ],
  },
  cta: {
    badge: "READY TO BUILD?",
    headline: "Let's Transform Your Digital Presence Together.",
    description:
      "Partner with Syntbit Technology Pvt. Ltd. for custom software, AI integration, and scalable digital solutions.",
    primaryLabel: "Start a Project",
    secondaryLabel: "Explore Services",
    cards: DEFAULT_CTA_CARDS,
  },
};

function normalizeCtaIcon(icon: unknown): CtaCardIcon {
  if (icon === "user" || icon === "client") return "user";
  if (icon === "settings" || icon === "gear" || icon === "cog") return "settings";
  return "lightbulb";
}

function CtaCardIconBadge({ icon }: { icon: CtaCardIcon }) {
  const Icon =
    icon === "user" ? UserCheck : icon === "settings" ? Settings : Lightbulb;
  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#dce6f2] bg-[#eef4fc] text-[#3569a6]">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

function normalizeAboutPayload(raw: unknown): AboutPageContent {
  const r =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};
  const source =
    r.content && typeof r.content === "object"
      ? (r.content as Record<string, unknown>)
      : r.about && typeof r.about === "object"
      ? (r.about as Record<string, unknown>)
      : r;

  const hero = (source.hero ?? {}) as Partial<AboutPageContent["hero"]>;
  const overview = (source.overview ?? {}) as Partial<
    AboutPageContent["overview"]
  >;
  const values = (source.values ?? {}) as Partial<AboutPageContent["values"]>;
  const milestones = (source.milestones ?? {}) as Partial<
    AboutPageContent["milestones"]
  >;
  const culture = (source.culture ?? {}) as Partial<
    AboutPageContent["culture"]
  >;
  const cta = (source.cta ?? {}) as Partial<AboutPageContent["cta"]> & {
    title?: string;
    primaryButton?: { label?: string };
    secondaryButton?: { label?: string };
    highlights?: Array<Partial<AboutCtaCard> & { _id?: string }>;
  };

  const heroImgs = Array.isArray(hero.images) ? hero.images : [];
  const cultureImgs = Array.isArray(culture.images) ? culture.images : [];

  const rawCards =
    Array.isArray(cta.cards) && cta.cards.length > 0
      ? cta.cards
      : Array.isArray(cta.highlights) && cta.highlights.length > 0
      ? cta.highlights
      : DEFAULT_CTA_CARDS;

  const ctaCards: AboutCtaCard[] = rawCards.map((c, idx) => ({
    id: c?.id || c?._id || `cta-c-${idx + 1}`,
    icon: normalizeCtaIcon(c?.icon),
    title: typeof c?.title === "string" ? c.title : "",
    description: typeof c?.description === "string" ? c.description : "",
  }));

  return {
    hero: {
      ...DEFAULT_ABOUT_CONTENT.hero,
      ...hero,
      images: [
        String(heroImgs[0] ?? ""),
        String(heroImgs[1] ?? ""),
        String(heroImgs[2] ?? ""),
      ],
      highlights:
        Array.isArray(hero.highlights) && hero.highlights.length > 0
          ? hero.highlights
          : DEFAULT_ABOUT_CONTENT.hero.highlights,
    },
    overview: { ...DEFAULT_ABOUT_CONTENT.overview, ...overview },
    values: {
      ...DEFAULT_ABOUT_CONTENT.values,
      ...values,
      items:
        Array.isArray(values.items) && values.items.length > 0
          ? values.items
          : DEFAULT_ABOUT_CONTENT.values.items,
    },
    milestones: {
      ...DEFAULT_ABOUT_CONTENT.milestones,
      ...milestones,
      items:
        Array.isArray(milestones.items) && milestones.items.length > 0
          ? milestones.items
          : DEFAULT_ABOUT_CONTENT.milestones.items,
    },
    culture: {
      ...DEFAULT_ABOUT_CONTENT.culture,
      ...culture,
      images: [
        String(cultureImgs[0] ?? ""),
        String(cultureImgs[1] ?? ""),
        String(cultureImgs[2] ?? ""),
      ],
      points:
        Array.isArray(culture.points) && culture.points.length > 0
          ? culture.points
          : DEFAULT_ABOUT_CONTENT.culture.points,
    },
    cta: {
      badge: cta.badge ?? DEFAULT_ABOUT_CONTENT.cta.badge,
      headline:
        cta.headline ?? cta.title ?? DEFAULT_ABOUT_CONTENT.cta.headline,
      description: cta.description ?? DEFAULT_ABOUT_CONTENT.cta.description,
      primaryLabel:
        cta.primaryLabel ??
        cta.primaryButton?.label ??
        DEFAULT_ABOUT_CONTENT.cta.primaryLabel,
      secondaryLabel:
        cta.secondaryLabel ??
        cta.secondaryButton?.label ??
        DEFAULT_ABOUT_CONTENT.cta.secondaryLabel,
      cards: ctaCards,
    },
  };
}

function buildApiAboutPayload(content: AboutPageContent) {
  return {
    key: "about-page",
    content,
    hero: content.hero,
    overview: content.overview,
    values: content.values,
    milestones: content.milestones,
    culture: content.culture,
    cta: {
      badge: content.cta.badge,
      title: content.cta.headline,
      headline: content.cta.headline,
      description: content.cta.description,
      primaryLabel: content.cta.primaryLabel,
      secondaryLabel: content.cta.secondaryLabel,
      primaryButton: { label: content.cta.primaryLabel, href: "/start-project" },
      secondaryButton: { label: content.cta.secondaryLabel, href: "/services" },
      cards: content.cta.cards,
      highlights: content.cta.cards,
    },
  };
}

type ToastItem = {
  id: number;
  tone: "success" | "error";
  title: string;
  message: string;
};

export function AboutPageStudioTab() {
  const [tab, setTab] = useState<AboutTabId>("hero");
  const [content, setContent] = useState<AboutPageContent>(DEFAULT_ABOUT_CONTENT);
  const [showPreview, setShowPreview] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCtaCardIndex, setEditingCtaCardIndex] = useState<number | null>(
    null
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeq = useRef(1);

  const pushToast = useCallback(
    (tone: ToastItem["tone"], title: string, message: string) => {
      const id = toastSeq.current++;
      setToasts((prev) => [...prev, { id, tone, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const loadAbout = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/about?t=${Date.now()}`, {
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data?.content || data?.about)) {
        setContent(normalizeAboutPayload(data));
      }
    } catch {
      pushToast("error", "Load Failed", "Could not load About CMS content.");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadAbout();
  }, [loadAbout]);

  const handlePublishAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/about", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildApiAboutPayload(content)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        pushToast("error", "Publish Failed", data?.message || "Invalid content.");
        return;
      }
      if (data?.content || data?.about) {
        setContent(normalizeAboutPayload(data));
      }
      setModalOpen(false);
      setEditingCtaCardIndex(null);
      pushToast("success", "Published", "About page saved to MongoDB.");
    } catch {
      pushToast("error", "Network Error", "Could not publish About content.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/about", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildApiAboutPayload(DEFAULT_ABOUT_CONTENT)),
      });
      const data = await res.json().catch(() => ({}));
      setContent(
        data?.content || data?.about
          ? normalizeAboutPayload(data)
          : DEFAULT_ABOUT_CONTENT
      );
      setEditingCtaCardIndex(null);
      pushToast("success", "Reset", "About CMS reset to defaults.");
    } finally {
      setResetting(false);
    }
  };

  const addCtaCard = () => {
    const newCard: AboutCtaCard = {
      id: `cta-c-${Date.now()}`,
      icon: "lightbulb",
      title: "",
      description: "",
    };
    setContent((c) => {
      const nextCards = [...c.cta.cards, newCard];
      setEditingCtaCardIndex(nextCards.length - 1);
      return { ...c, cta: { ...c.cta, cards: nextCards } };
    });
  };

  const deleteCtaCard = (index: number) => {
    setContent((c) => ({
      ...c,
      cta: {
        ...c.cta,
        cards: c.cta.cards.filter((_, i) => i !== index),
      },
    }));
    setEditingCtaCardIndex((curr) =>
      curr === null ? null : curr === index ? null : curr > index ? curr - 1 : curr
    );
  };

  const tabs: Array<{ id: AboutTabId; label: string; Icon: React.ElementType }> =
    [
      { id: "hero", label: "Hero", Icon: Sparkles },
      { id: "overview", label: "Overview", Icon: Layers },
      { id: "values", label: "Values", Icon: Award },
      { id: "milestones", label: "Milestones", Icon: Flag },
      { id: "culture", label: "Culture", Icon: Users },
      { id: "cta", label: "CTA", Icon: Megaphone },
    ];

  const activeEditingCard =
    editingCtaCardIndex !== null ? content.cta.cards[editingCtaCardIndex] : null;

  return (
    <form onSubmit={(e) => void handlePublishAll(e)} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#83a9d7]/50 bg-white p-5">
        <div>
          <span className="rounded-full border border-[#c6d8ec] bg-[#f7fafe] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#3569a6]">
            ABOUT-PAGE
          </span>
          <h2 className="mt-1 text-xl font-extrabold text-[#10243d]">
            About Page Studio
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3 py-2 text-xs font-semibold text-[#10243d]"
          >
            {showPreview ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            <span>{showPreview ? "Hide Preview" : "Show Preview"}</span>
          </button>
          <a
            href="/about"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3 py-2 text-xs font-semibold text-[#10243d]"
          >
            <span>Preview</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={resetting || saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3 py-2 text-xs font-semibold text-[#10243d]"
          >
            <RotateCcw
              className={`h-3.5 w-3.5 ${resetting ? "animate-spin" : ""}`}
            />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => void loadAbout()}
            disabled={loading}
            className="cursor-pointer rounded-xl border border-[#c6d8ec] bg-white p-2 text-[#10243d]"
            aria-label="Reload"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Publishing..." : "Publish All"}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#dce6f2] bg-white p-2">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              tab === id
                ? "bg-[#10243d] text-white"
                : "text-[#4c617a] hover:bg-[#eef4fc]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div
        className={`grid gap-4 ${
          showPreview
            ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
            : "grid-cols-1"
        }`}
      >
        {/* INLINE EDITOR */}
        <div className="space-y-4 rounded-3xl border border-[#83a9d7]/45 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[#10243d] capitalize">
              {tab} Section (Inline)
            </h3>
            <div className="flex items-center gap-2">
              {tab === "cta" && (
                <button
                  type="button"
                  onClick={addCtaCard}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#10243d] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Card</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1.5 text-xs font-semibold text-[#10243d]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Edit</span>
              </button>
            </div>
          </div>

          {tab === "hero" && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <InputBox
                  label="Badge"
                  value={content.hero.badge}
                  onChange={(v) =>
                    setContent((c) => ({ ...c, hero: { ...c.hero, badge: v } }))
                  }
                />
                <InputBox
                  label="Highlight Text"
                  value={content.hero.highlightText}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      hero: { ...c.hero, highlightText: v },
                    }))
                  }
                />
              </div>
              <InputBox
                label="Headline"
                value={content.hero.headline}
                onChange={(v) =>
                  setContent((c) => ({ ...c, hero: { ...c.hero, headline: v } }))
                }
              />
              <TextBox
                label="Description"
                value={content.hero.description}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    hero: { ...c.hero, description: v },
                  }))
                }
              />
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-[#10243d]">
                  Hero Highlights (3 Cards)
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {content.hero.highlights.map((h, i) => (
                    <div
                      key={h.id || i}
                      className="space-y-2 rounded-2xl border border-[#e5edf6] bg-[#f9fbfe] p-3"
                    >
                      <input
                        value={h.title}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            hero: {
                              ...c.hero,
                              highlights: c.hero.highlights.map((item, idx) =>
                                idx === i
                                  ? { ...item, title: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                        placeholder="Title"
                        className="w-full rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={h.description}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            hero: {
                              ...c.hero,
                              highlights: c.hero.highlights.map((item, idx) =>
                                idx === i
                                  ? { ...item, description: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                        placeholder="Description"
                        className="w-full rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "overview" && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <InputBox
                  label="Badge"
                  value={content.overview.badge}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      overview: { ...c.overview, badge: v },
                    }))
                  }
                />
                <InputBox
                  label="Headline"
                  value={content.overview.headline}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      overview: { ...c.overview, headline: v },
                    }))
                  }
                />
              </div>
              <TextBox
                label="Description"
                value={content.overview.description}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    overview: { ...c.overview, description: v },
                  }))
                }
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2 rounded-2xl border border-[#e5edf6] p-3">
                  <InputBox
                    label="Vision Title"
                    value={content.overview.visionTitle}
                    onChange={(v) =>
                      setContent((c) => ({
                        ...c,
                        overview: { ...c.overview, visionTitle: v },
                      }))
                    }
                  />
                  <TextBox
                    label="Vision Description"
                    value={content.overview.visionDescription}
                    onChange={(v) =>
                      setContent((c) => ({
                        ...c,
                        overview: { ...c.overview, visionDescription: v },
                      }))
                    }
                  />
                </div>
                <div className="space-y-2 rounded-2xl border border-[#e5edf6] p-3">
                  <InputBox
                    label="Mission Title"
                    value={content.overview.missionTitle}
                    onChange={(v) =>
                      setContent((c) => ({
                        ...c,
                        overview: { ...c.overview, missionTitle: v },
                      }))
                    }
                  />
                  <TextBox
                    label="Mission Description"
                    value={content.overview.missionDescription}
                    onChange={(v) =>
                      setContent((c) => ({
                        ...c,
                        overview: { ...c.overview, missionDescription: v },
                      }))
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "values" && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <InputBox
                  label="Badge"
                  value={content.values.badge}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      values: { ...c.values, badge: v },
                    }))
                  }
                />
                <InputBox
                  label="Heading"
                  value={content.values.headline}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      values: { ...c.values, headline: v },
                    }))
                  }
                />
              </div>
              <InputBox
                label="Subtitle"
                value={content.values.subtitle}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    values: { ...c.values, subtitle: v },
                  }))
                }
              />
              <div className="grid gap-3 sm:grid-cols-2">
                {content.values.items.map((item, i) => (
                  <div
                    key={item.id || i}
                    className="space-y-2 rounded-2xl border border-[#e5edf6] bg-[#f9fbfe] p-3"
                  >
                    <input
                      value={item.title}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          values: {
                            ...c.values,
                            items: c.values.items.map((v, idx) =>
                              idx === i ? { ...v, title: e.target.value } : v
                            ),
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          values: {
                            ...c.values,
                            items: c.values.items.map((v, idx) =>
                              idx === i
                                ? { ...v, description: e.target.value }
                                : v
                            ),
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "milestones" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#10243d]">
                  Timeline Items
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setContent((c) => ({
                      ...c,
                      milestones: {
                        ...c.milestones,
                        items: [
                          ...c.milestones.items,
                          {
                            id: `ms-${Date.now()}`,
                            year: "2026",
                            title: "New Milestone",
                            description: "Milestone details.",
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#c6d8ec] px-2.5 py-1 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {content.milestones.items.map((m, i) => (
                <div
                  key={m.id || i}
                  className="grid gap-2 rounded-2xl border border-[#e5edf6] bg-[#f9fbfe] p-3 sm:grid-cols-[90px_1fr_auto]"
                >
                  <input
                    value={m.year}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        milestones: {
                          ...c.milestones,
                          items: c.milestones.items.map((item, idx) =>
                            idx === i ? { ...item, year: e.target.value } : item
                          ),
                        },
                      }))
                    }
                    className="rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <div className="space-y-1.5">
                    <input
                      value={m.title}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          milestones: {
                            ...c.milestones,
                            items: c.milestones.items.map((item, idx) =>
                              idx === i
                                ? { ...item, title: e.target.value }
                                : item
                            ),
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <input
                      value={m.description}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          milestones: {
                            ...c.milestones,
                            items: c.milestones.items.map((item, idx) =>
                              idx === i
                                ? { ...item, description: e.target.value }
                                : item
                            ),
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setContent((c) => ({
                        ...c,
                        milestones: {
                          ...c.milestones,
                          items: c.milestones.items.filter((_, idx) => idx !== i),
                        },
                      }))
                    }
                    className="cursor-pointer rounded-lg border border-rose-200 p-2 text-rose-600"
                    aria-label="Delete milestone"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "culture" && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <InputBox
                  label="Badge"
                  value={content.culture.badge}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      culture: { ...c.culture, badge: v },
                    }))
                  }
                />
                <InputBox
                  label="Highlight Text"
                  value={content.culture.highlightText}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      culture: { ...c.culture, highlightText: v },
                    }))
                  }
                />
              </div>
              <InputBox
                label="Headline"
                value={content.culture.headline}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    culture: { ...c.culture, headline: v },
                  }))
                }
              />
              <TextBox
                label="Description"
                value={content.culture.description}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    culture: { ...c.culture, description: v },
                  }))
                }
              />
              <div className="space-y-2">
                {content.culture.points.map((pt, i) => (
                  <div key={pt.id || i} className="flex gap-2">
                    <input
                      value={pt.emoji}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          culture: {
                            ...c.culture,
                            points: c.culture.points.map((p, idx) =>
                              idx === i ? { ...p, emoji: e.target.value } : p
                            ),
                          },
                        }))
                      }
                      className="w-14 rounded-lg border border-[#c6d8ec] px-2 py-1.5 text-center text-xs"
                    />
                    <input
                      value={pt.text}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          culture: {
                            ...c.culture,
                            points: c.culture.points.map((p, idx) =>
                              idx === i ? { ...p, text: e.target.value } : p
                            ),
                          },
                        }))
                      }
                      className="flex-1 rounded-lg border border-[#c6d8ec] px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "cta" && (
            <div className="space-y-4">
              <InputBox
                label="Badge"
                value={content.cta.badge}
                onChange={(v) =>
                  setContent((c) => ({ ...c, cta: { ...c.cta, badge: v } }))
                }
              />
              <InputBox
                label="Headline"
                value={content.cta.headline}
                onChange={(v) =>
                  setContent((c) => ({ ...c, cta: { ...c.cta, headline: v } }))
                }
              />
              <TextBox
                label="Description"
                value={content.cta.description}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    cta: { ...c.cta, description: v },
                  }))
                }
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <InputBox
                  label="Primary Button"
                  value={content.cta.primaryLabel}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      cta: { ...c.cta, primaryLabel: v },
                    }))
                  }
                />
                <InputBox
                  label="Secondary Button"
                  value={content.cta.secondaryLabel}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      cta: { ...c.cta, secondaryLabel: v },
                    }))
                  }
                />
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#10243d]">
                    CTA Highlight Cards ({content.cta.cards.length})
                  </span>
                  <button
                    type="button"
                    onClick={addCtaCard}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#c6d8ec] bg-[#f4f8fd] px-2.5 py-1 text-xs font-semibold text-[#10243d]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Card
                  </button>
                </div>

                <div className="space-y-2.5">
                  {content.cta.cards.map((card, i) => (
                    <div
                      key={card.id || i}
                      className="space-y-2 rounded-2xl border border-[#e5edf6] bg-[#f9fbfe] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <CtaCardIconBadge icon={card.icon} />
                          <select
                            value={card.icon}
                            onChange={(e) => {
                              const nextIcon = normalizeCtaIcon(e.target.value);
                              setContent((c) => ({
                                ...c,
                                cta: {
                                  ...c.cta,
                                  cards: c.cta.cards.map((item, idx) =>
                                    idx === i ? { ...item, icon: nextIcon } : item
                                  ),
                                },
                              }));
                            }}
                            className="rounded-lg border border-[#c6d8ec] bg-white px-2 py-1 text-xs font-semibold text-[#10243d]"
                          >
                            <option value="lightbulb">Lightbulb</option>
                            <option value="user">User</option>
                            <option value="settings">Settings</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingCtaCardIndex(i)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1 text-xs font-semibold text-[#10243d]"
                          >
                            <Pencil className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCtaCard(i)}
                            className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50/70 p-1.5 text-rose-600"
                            aria-label="Delete CTA card"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <input
                        value={card.title}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            cta: {
                              ...c.cta,
                              cards: c.cta.cards.map((item, idx) =>
                                idx === i
                                  ? { ...item, title: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                        placeholder="Card title"
                        className="w-full rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#10243d]"
                      />
                      <textarea
                        rows={2}
                        value={card.description}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            cta: {
                              ...c.cta,
                              cards: c.cta.cards.map((item, idx) =>
                                idx === i
                                  ? { ...item, description: e.target.value }
                                  : item
                              ),
                            },
                          }))
                        }
                        placeholder="Card description"
                        className="w-full rounded-lg border border-[#c6d8ec] bg-white px-2.5 py-1.5 text-xs text-[#4c617a]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* LIVE PREVIEW */}
        {showPreview && (
          <div className="space-y-4 rounded-3xl border border-[#83a9d7]/45 bg-[#f7fafe] p-5">
            <div className="font-mono text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
              LIVE PREVIEW · {tab}
            </div>

            {tab === "hero" && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#dce6f2] bg-white p-4">
                  <span className="rounded-full border border-[#dce6f2] px-2.5 py-0.5 text-[10px] font-semibold text-[#4c617a]">
                    {content.hero.badge}
                  </span>
                  <h4 className="mt-2 font-[Georgia,serif] text-xl font-bold text-[#10243d]">
                    {content.hero.headline}{" "}
                    <span className="text-[#295c96]">
                      {content.hero.highlightText}
                    </span>
                  </h4>
                  <p className="mt-1.5 text-xs text-[#64758a]">
                    {content.hero.description}
                  </p>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {content.hero.highlights.map((h) => (
                    <div
                      key={h.id}
                      className="rounded-xl border border-[#dce6f2] bg-white p-3"
                    >
                      <div className="text-xs font-bold text-[#10243d]">
                        {h.title}
                      </div>
                      <div className="mt-1 text-[11px] text-[#64758a]">
                        {h.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "overview" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#dce6f2] bg-white p-4">
                  <div className="text-[10px] font-bold text-[#3569a6]">
                    {content.overview.badge}
                  </div>
                  <div className="mt-1 font-[Georgia,serif] text-base font-bold text-[#10243d]">
                    {content.overview.headline}
                  </div>
                  <p className="mt-1 text-xs text-[#64758a]">
                    {content.overview.description}
                  </p>
                </div>
                <div className="space-y-2.5">
                  <div className="rounded-2xl border border-[#dce6f2] bg-white p-3.5">
                    <div className="text-xs font-bold text-[#10243d]">
                      {content.overview.visionTitle}
                    </div>
                    <p className="mt-0.5 text-xs text-[#64758a]">
                      {content.overview.visionDescription}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#dce6f2] bg-white p-3.5">
                    <div className="text-xs font-bold text-[#10243d]">
                      {content.overview.missionTitle}
                    </div>
                    <p className="mt-0.5 text-xs text-[#64758a]">
                      {content.overview.missionDescription}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {tab === "values" && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {content.values.items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#dce6f2] bg-white p-3.5"
                  >
                    <div className="text-xs font-bold text-[#10243d]">
                      {item.title}
                    </div>
                    <p className="mt-1 text-xs text-[#64758a]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {tab === "milestones" && (
              <div className="space-y-2.5">
                {content.milestones.items.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl border border-[#dce6f2] bg-white p-3.5"
                  >
                    <span className="rounded-full bg-[#eef4fc] px-2 py-0.5 font-mono text-[10px] font-bold text-[#3569a6]">
                      {m.year}
                    </span>
                    <div className="mt-1 text-xs font-bold text-[#10243d]">
                      {m.title}
                    </div>
                    <p className="text-xs text-[#64758a]">{m.description}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === "culture" && (
              <div className="space-y-3 rounded-2xl border border-[#dce6f2] bg-white p-4">
                <h4 className="font-[Georgia,serif] text-lg font-bold text-[#10243d]">
                  {content.culture.headline}{" "}
                  <span className="text-[#295c96]">
                    {content.culture.highlightText}
                  </span>
                </h4>
                <div className="space-y-2">
                  {content.culture.points.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center gap-2 rounded-xl border border-[#e5edf6] px-3 py-2 text-xs font-medium text-[#10243d]"
                    >
                      <Check className="h-3.5 w-3.5 text-[#3569a6]" />
                      <span>{p.emoji}</span>
                      <span>{p.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "cta" && (
              <div className="space-y-3">
                {content.cta.cards.length > 0 && (
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {content.cta.cards.map((card, i) => (
                      <div
                        key={card.id || i}
                        className="rounded-2xl border border-[#dce6f2] bg-white p-3.5 shadow-[0_4px_14px_rgba(16,36,61,0.04)]"
                      >
                        <CtaCardIconBadge icon={card.icon} />
                        <div className="mt-2 text-xs font-bold text-[#10243d]">
                          {card.title || "Untitled Card"}
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[#64758a]">
                          {card.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="rounded-2xl border border-[#dce6f2] bg-white p-5 text-center">
                  <span className="rounded-full border border-[#dce6f2] px-2.5 py-0.5 text-[10px] font-semibold text-[#4c617a]">
                    {content.cta.badge}
                  </span>
                  <h4 className="mt-2 font-[Georgia,serif] text-lg font-bold text-[#10243d]">
                    {content.cta.headline}
                  </h4>
                  <p className="mt-1 text-xs text-[#64758a]">
                    {content.cta.description}
                  </p>
                  <div className="mt-3 flex justify-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#10243d] px-3.5 py-1.5 text-xs font-semibold text-white">
                      {content.cta.primaryLabel}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <span className="rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#10243d]">
                      {content.cta.secondaryLabel}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {(modalOpen || activeEditingCard) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4">
          <div className="w-full max-w-lg rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5edf6] pb-3">
              <h3 className="text-base font-extrabold text-[#10243d] capitalize">
                {activeEditingCard
                  ? `Edit CTA Card #${(editingCtaCardIndex ?? 0) + 1}`
                  : `Edit ${tab}`}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditingCtaCardIndex(null);
                }}
                className="cursor-pointer rounded-xl p-1 text-[#64758a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeEditingCard && editingCtaCardIndex !== null ? (
              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="text-[10px] font-bold tracking-wider text-[#64758a] uppercase">
                    Icon
                  </span>
                  <select
                    value={activeEditingCard.icon}
                    onChange={(e) => {
                      const nextIcon = normalizeCtaIcon(e.target.value);
                      setContent((c) => ({
                        ...c,
                        cta: {
                          ...c.cta,
                          cards: c.cta.cards.map((item, idx) =>
                            idx === editingCtaCardIndex
                              ? { ...item, icon: nextIcon }
                              : item
                          ),
                        },
                      }));
                    }}
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3 py-2 text-sm text-[#10243d]"
                  >
                    <option value="lightbulb">Lightbulb</option>
                    <option value="user">User</option>
                    <option value="settings">Settings</option>
                  </select>
                </label>
                <InputBox
                  label="Card Title"
                  value={activeEditingCard.title}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      cta: {
                        ...c.cta,
                        cards: c.cta.cards.map((item, idx) =>
                          idx === editingCtaCardIndex
                            ? { ...item, title: v }
                            : item
                        ),
                      },
                    }))
                  }
                />
                <TextBox
                  label="Description"
                  value={activeEditingCard.description}
                  onChange={(v) =>
                    setContent((c) => ({
                      ...c,
                      cta: {
                        ...c.cta,
                        cards: c.cta.cards.map((item, idx) =>
                          idx === editingCtaCardIndex
                            ? { ...item, description: v }
                            : item
                        ),
                      },
                    }))
                  }
                />
              </div>
            ) : (
              <p className="mt-3 text-xs text-[#64758a]">
                Inline fields on the studio card are already live-synced. Click
                Done to close or Publish All to save to MongoDB.
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditingCtaCardIndex(null);
                }}
                className="cursor-pointer rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {toasts.length > 0 && (
        <div className="fixed top-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`rounded-2xl border px-4 py-3 text-xs shadow-lg ${
                t.tone === "error"
                  ? "border-rose-300 bg-rose-50 text-rose-900"
                  : "border-emerald-300 bg-emerald-50 text-emerald-900"
              }`}
            >
              <div className="font-bold">{t.title}</div>
              <div className="mt-0.5 opacity-85">{t.message}</div>
            </div>
          ))}
        </div>
      )}
    </form>
  );
}

function InputBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-bold tracking-wider text-[#64758a] uppercase">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3 py-2 text-sm text-[#10243d] outline-none focus:border-[#3569a6]"
      />
    </label>
  );
}

function TextBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-[10px] font-bold tracking-wider text-[#64758a] uppercase">
        {label}
      </span>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3 py-2 text-sm text-[#10243d] outline-none focus:border-[#3569a6]"
      />
    </label>
  );
}