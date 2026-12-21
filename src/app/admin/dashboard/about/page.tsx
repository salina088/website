"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Compass,
  ExternalLink,
  Flag,
  Layers,
  Megaphone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";

type SectionTab =
  | "hero"
  | "overview"
  | "goals"
  | "values"
  | "milestones"
  | "culture"
  | "cta";

interface GoalItem {
  id: string;
  icon: "target" | "eye";
  title: string;
  description: string;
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
  };
  overview: {
    badge: string;
    title: string;
    description: string;
    image: string;
  };
  goals: GoalItem[];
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
  };
}

const DEFAULT_ABOUT: AboutPayload = {
  hero: {
    badge: "ABOUT SYNTHBIT",
    lineOne: "Our Innovation",
    lineTwo: "Hub for",
    highlightLine: "Digital",
    lineFour: "Transformation.",
    description:
      "Syntbit Technology Pvt. Ltd. is a technology company delivering innovative IT services, custom software development, AI integration, and digital solutions.",
  },
  overview: {
    badge: "WHO WE ARE",
    title: "Building Technology for a Smarter Tomorrow.",
    description:
      "Syntbit Technology Pvt. Ltd. is a team of passionate engineers, designers, and problem-solvers committed to reliable digital solutions.",
    image: "/images/about/Collaborate.jpg",
  },
  goals: [
    {
      id: "vision",
      icon: "eye",
      title: "Our Vision",
      description:
        "To be a leading global technology partner, recognized for innovation, excellence, and positive impact.",
    },
    {
      id: "mission",
      icon: "target",
      title: "Our Mission",
      description:
        "To deliver innovative, reliable, and scalable technology solutions that create real value.",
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
    items: [
      { id: "m-1", year: "2024", title: "Company Founded", description: "Established to transform digital experiences." },
      { id: "m-2", year: "2025", title: "First Major Client", description: "Delivered end-to-end platform architecture." },
    ],
  },
  culture: {
    badge: "OUR CULTURE",
    titleStart: "Crafted by ",
    titleHighlight: "Builders",
    titleEnd: ", Built for What Comes Next",
    description:
      "Great software starts with trust, open collaboration, and deep engineering discipline.",
    highlights: [
      { id: "h-1", emoji: "🏆", label: "Excellence in everything we do" },
      { id: "h-2", emoji: "🤝", label: "Collaborative & supportive environment" },
    ],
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
  },
};

const TABS: Array<{
  id: SectionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "hero", label: "Hero", icon: Sparkles },
  { id: "overview", label: "Overview", icon: Layers },
  { id: "goals", label: "Goals", icon: Compass },
  { id: "values", label: "Values", icon: Award },
  { id: "milestones", label: "Milestones", icon: Flag },
  { id: "culture", label: "Culture", icon: Users },
  { id: "cta", label: "CTA", icon: Megaphone },
];

function stripTrailingArrow(label: string): string {
  return label.replace(/\s*(?:->|→|⟶|➔)\s*$/u, "").trim();
}

function normalizePayload(raw: Record<string, unknown>): AboutPayload {
  const hero = (raw.hero as Partial<AboutPayload["hero"]>) ?? {};
  const overview = (raw.overview as Partial<AboutPayload["overview"]>) ?? {};
  const values = (raw.values as Partial<AboutPayload["values"]>) ?? {};
  const milestones = (raw.milestones as Partial<AboutPayload["milestones"]>) ?? {};
  const culture = (raw.culture as Partial<AboutPayload["culture"]>) ?? {};
  const cta = (raw.cta as Partial<AboutPayload["cta"]>) ?? {};

  const goals: GoalItem[] =
    Array.isArray(raw.goals) && raw.goals.length > 0
      ? raw.goals.map((g, idx) => {
          const rec = (g as Partial<GoalItem> & { _id?: string }) ?? {};
          return {
            id: rec.id || rec._id || `goal-${idx + 1}`,
            icon: rec.icon === "eye" ? "eye" : "target",
            title: typeof rec.title === "string" ? rec.title : "",
            description: typeof rec.description === "string" ? rec.description : "",
          };
        })
      : DEFAULT_ABOUT.goals;

  return {
    hero: { ...DEFAULT_ABOUT.hero, ...hero },
    overview: { ...DEFAULT_ABOUT.overview, ...overview },
    goals,
    values: {
      ...DEFAULT_ABOUT.values,
      ...values,
      items:
        Array.isArray(values.items) && values.items.length > 0
          ? (values.items as ValueItem[])
          : DEFAULT_ABOUT.values.items,
    },
    milestones: {
      ...DEFAULT_ABOUT.milestones,
      ...milestones,
      items:
        Array.isArray(milestones.items) && milestones.items.length > 0
          ? (milestones.items as MilestoneItem[])
          : DEFAULT_ABOUT.milestones.items,
    },
    culture: {
      ...DEFAULT_ABOUT.culture,
      ...culture,
      highlights:
        Array.isArray(culture.highlights) && culture.highlights.length > 0
          ? (culture.highlights as CultureHighlight[])
          : DEFAULT_ABOUT.culture.highlights,
      images: {
        tall: { ...DEFAULT_ABOUT.culture.images.tall, ...(culture.images?.tall ?? {}) },
        topRight: { ...DEFAULT_ABOUT.culture.images.topRight, ...(culture.images?.topRight ?? {}) },
        bottomRight: {
          ...DEFAULT_ABOUT.culture.images.bottomRight,
          ...(culture.images?.bottomRight ?? {}),
        },
      },
    },
    cta: {
      ...DEFAULT_ABOUT.cta,
      ...cta,
      primaryButton: {
        label: stripTrailingArrow(
          cta.primaryButton?.label || DEFAULT_ABOUT.cta.primaryButton.label
        ),
        href: "/start-project",
      },
      secondaryButton: {
        ...DEFAULT_ABOUT.cta.secondaryButton,
        ...(cta.secondaryButton ?? {}),
      },
    },
  };
}

export default function AdminAboutDashboardPage() {
  const [activeTab, setActiveTab] = useState<SectionTab>("hero");
  const [form, setForm] = useState<AboutPayload>(DEFAULT_ABOUT);
  const [savedSnapshot, setSavedSnapshot] = useState<AboutPayload>(DEFAULT_ABOUT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3000);
  };

  const loadAbout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/about", { credentials: "include", cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        setError(data?.message || `Failed to load About content (${res.status}).`);
        return;
      }
      const source = data?.about ?? data?.data;
      if (source && typeof source === "object") {
        const normalized = normalizePayload(source as Record<string, unknown>);
        setForm(normalized);
        setSavedSnapshot(normalized);
      }
    } catch {
      setError("Network error while loading /api/about.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAbout();
  }, [loadAbout]);

  const handlePublishAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payloadToSave: AboutPayload = {
      ...form,
      cta: {
        ...form.cta,
        primaryButton: {
          label: stripTrailingArrow(form.cta.primaryButton.label) || "Start a Project",
          href: "/start-project",
        },
      },
    };
    try {
      const res = await fetch("/api/about", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadToSave),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        setError(data?.message || `Failed to publish About content (${res.status}).`);
        return;
      }
      const updated = data?.about ?? data?.data;
      const finalDoc =
        updated && typeof updated === "object"
          ? normalizePayload(updated as Record<string, unknown>)
          : payloadToSave;
      setForm(finalDoc);
      setSavedSnapshot(finalDoc);
      notify("About Us sections published to MongoDB.");
    } catch {
      setError("Network error while saving /api/about.");
    } finally {
      setSaving(false);
    }
  };

  const activeTabMeta = useMemo(
    () => TABS.find((t) => t.id === activeTab) ?? TABS[0],
    [activeTab]
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f4f7fb] text-[#10243d]">
      <form
        onSubmit={handlePublishAll}
        className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6 lg:px-8"
      >
        {/* Studio Header */}
        <header className="flex flex-col gap-4 rounded-3xl border border-[#83a9d7]/50 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.06)] lg:flex-row lg:items-center lg:justify-between lg:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/about"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-[#f7fafe] px-3 py-1 text-xs font-semibold text-[#3569a6] hover:bg-[#eef4fc]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>About Us Page</span>
              </Link>
              <span className="rounded-full border border-[#dce6f2] bg-[#f4f7fb] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#537ca9]">
                ABOUT-PAGE
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              About Page Studio
            </h1>
            <p className="mt-0.5 text-sm text-[#64758a]">
              Live multi-section editor for Hero, Overview, Goals, Values, Milestones, Culture &amp; CTA.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/about"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc] sm:text-sm"
            >
              <span>Preview</span>
              <ExternalLink className="h-4 w-4 text-[#3569a6]" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setForm(savedSnapshot);
                notify("Reverted unsaved edits.");
              }}
              disabled={loading || saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc] disabled:opacity-50 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4 text-[#3569a6]" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={loadAbout}
              disabled={loading || saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc] disabled:opacity-50 sm:text-sm"
              title="Reload from MongoDB"
            >
              <RefreshCw className={`h-4 w-4 text-[#3569a6] ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="submit"
              disabled={saving || loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white shadow-[0_10px_20px_rgba(16,36,61,0.16)] hover:bg-[#0d2038] disabled:opacity-50 sm:text-sm"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Publishing..." : "Publish All"}</span>
            </button>
          </div>
        </header>

        {/* Pill Section Switcher */}
        <nav
          aria-label="About Us sections"
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#dce6f2] bg-white p-2 shadow-[0_6px_20px_rgba(16,36,61,0.04)]"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  isActive
                    ? "bg-[#10243d] text-white shadow-sm"
                    : "text-[#4c617a] hover:bg-[#eef4fc] hover:text-[#10243d]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {toast && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#83a9d7] bg-[#eef4fc] px-4 py-3 text-sm font-medium text-[#10243d]">
            <CheckCircle2 className="h-4 w-4 text-[#3569a6]" />
            <span>{toast}</span>
          </div>
        )}
        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* Split Editor + Live Preview Card */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Active Section Fields */}
          <section className="rounded-3xl border border-[#83a9d7]/50 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.05)] sm:p-6 lg:col-span-7">
            <h2 className="text-lg font-bold">{activeTabMeta.label} Content</h2>

            {activeTab === "hero" && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                <div className="sm:col-span-2">
                  <Field
                    label="Line Four"
                    value={form.hero.lineFour}
                    onChange={(v) => setForm((p) => ({ ...p, hero: { ...p.hero, lineFour: v } }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <TextAreaField
                    label="Description"
                    value={form.hero.description}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, hero: { ...p.hero, description: v } }))
                    }
                  />
                </div>
              </div>
            )}

            {activeTab === "overview" && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                <div className="sm:col-span-2">
                  <Field
                    label="Image Path or URL"
                    value={form.overview.image}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, overview: { ...p.overview, image: v } }))
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <TextAreaField
                    label="Description"
                    value={form.overview.description}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, overview: { ...p.overview, description: v } }))
                    }
                  />
                </div>
              </div>
            )}

            {activeTab === "goals" && (
              <div className="mt-4 space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        goals: [
                          ...p.goals,
                          { id: `goal-${Date.now()}`, icon: "target", title: "", description: "" },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#83a9d7]/60 bg-[#eef4fc] px-3 py-1.5 text-xs font-semibold text-[#10243d]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#3569a6]" />
                    <span>Add Goal</span>
                  </button>
                </div>
                {form.goals.map((goal, idx) => (
                  <div
                    key={goal.id}
                    className="space-y-2.5 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#3569a6]">
                        GOAL #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <select
                          value={goal.icon}
                          onChange={(e) => {
                            const nextIcon: GoalItem["icon"] =
                              e.target.value === "eye" ? "eye" : "target";
                            setForm((p) => ({
                              ...p,
                              goals: p.goals.map((g, i) =>
                                i === idx ? { ...g, icon: nextIcon } : g
                              ),
                            }));
                          }}
                          className="rounded-lg border border-[#c6d8ec] bg-white px-2 py-1 text-xs font-semibold"
                        >
                          <option value="target">Target</option>
                          <option value="eye">Eye</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((p) => ({
                              ...p,
                              goals: p.goals.filter((_, i) => i !== idx),
                            }))
                          }
                          className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <Field
                      label="Title"
                      value={goal.title}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          goals: p.goals.map((g, i) => (i === idx ? { ...g, title: v } : g)),
                        }))
                      }
                    />
                    <TextAreaField
                      label="Description"
                      value={goal.description}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          goals: p.goals.map((g, i) =>
                            i === idx ? { ...g, description: v } : g
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "values" && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field
                    label="Badge"
                    value={form.values.badge}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, values: { ...p.values, badge: v } }))
                    }
                  />
                  <Field
                    label="Title"
                    value={form.values.title}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, values: { ...p.values, title: v } }))
                    }
                  />
                  <div className="sm:col-span-2">
                    <Field
                      label="Subtitle"
                      value={form.values.subtitle}
                      onChange={(v) =>
                        setForm((p) => ({ ...p, values: { ...p.values, subtitle: v } }))
                      }
                    />
                  </div>
                </div>
                {form.values.items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-2 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-3.5"
                  >
                    <Field
                      label={`Value #${idx + 1} Title`}
                      value={item.title}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          values: {
                            ...p.values,
                            items: p.values.items.map((it, i) =>
                              i === idx ? { ...it, title: v } : it
                            ),
                          },
                        }))
                      }
                    />
                    <TextAreaField
                      label="Description"
                      value={item.description}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          values: {
                            ...p.values,
                            items: p.values.items.map((it, i) =>
                              i === idx ? { ...it, description: v } : it
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "milestones" && (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field
                    label="Badge"
                    value={form.milestones.badge}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        milestones: { ...p.milestones, badge: v },
                      }))
                    }
                  />
                  <Field
                    label="Title"
                    value={form.milestones.title}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        milestones: { ...p.milestones, title: v },
                      }))
                    }
                  />
                </div>
                {form.milestones.items.map((m, idx) => (
                  <div
                    key={m.id}
                    className="space-y-2 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-3.5"
                  >
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <Field
                        label="Year"
                        value={m.year}
                        onChange={(v) =>
                          setForm((p) => ({
                            ...p,
                            milestones: {
                              ...p.milestones,
                              items: p.milestones.items.map((it, i) =>
                                i === idx ? { ...it, year: v } : it
                              ),
                            },
                          }))
                        }
                      />
                      <div className="sm:col-span-2">
                        <Field
                          label="Title"
                          value={m.title}
                          onChange={(v) =>
                            setForm((p) => ({
                              ...p,
                              milestones: {
                                ...p.milestones,
                                items: p.milestones.items.map((it, i) =>
                                  i === idx ? { ...it, title: v } : it
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                    <TextAreaField
                      label="Description"
                      value={m.description}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          milestones: {
                            ...p.milestones,
                            items: p.milestones.items.map((it, i) =>
                              i === idx ? { ...it, description: v } : it
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "culture" && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Badge"
                  value={form.culture.badge}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, culture: { ...p.culture, badge: v } }))
                  }
                />
                <Field
                  label="Title Start"
                  value={form.culture.titleStart}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, culture: { ...p.culture, titleStart: v } }))
                  }
                />
                <Field
                  label="Title Highlight"
                  value={form.culture.titleHighlight}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      culture: { ...p.culture, titleHighlight: v },
                    }))
                  }
                />
                <Field
                  label="Title End"
                  value={form.culture.titleEnd}
                  onChange={(v) =>
                    setForm((p) => ({ ...p, culture: { ...p.culture, titleEnd: v } }))
                  }
                />
                <div className="sm:col-span-2">
                  <TextAreaField
                    label="Description"
                    value={form.culture.description}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, culture: { ...p.culture, description: v } }))
                    }
                  />
                </div>
                <Field
                  label="Tall Image"
                  value={form.culture.images.tall.src}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      culture: {
                        ...p.culture,
                        images: { ...p.culture.images, tall: { ...p.culture.images.tall, src: v } },
                      },
                    }))
                  }
                />
                <Field
                  label="Top-Right Image"
                  value={form.culture.images.topRight.src}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      culture: {
                        ...p.culture,
                        images: {
                          ...p.culture.images,
                          topRight: { ...p.culture.images.topRight, src: v },
                        },
                      },
                    }))
                  }
                />
              </div>
            )}

            {activeTab === "cta" && (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Badge"
                  value={form.cta.badge}
                  onChange={(v) => setForm((p) => ({ ...p, cta: { ...p.cta, badge: v } }))}
                />
                <Field
                  label="Heading"
                  value={form.cta.title}
                  onChange={(v) => setForm((p) => ({ ...p, cta: { ...p.cta, title: v } }))}
                />
                <div className="sm:col-span-2">
                  <TextAreaField
                    label="Description"
                    value={form.cta.description}
                    onChange={(v) =>
                      setForm((p) => ({ ...p, cta: { ...p.cta, description: v } }))
                    }
                  />
                </div>
                <Field
                  label="Primary Button Label"
                  value={form.cta.primaryButton.label}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      cta: {
                        ...p.cta,
                        primaryButton: { label: stripTrailingArrow(v), href: "/start-project" },
                      },
                    }))
                  }
                />
                <Field
                  label="Primary Button Link (Locked)"
                  value="/start-project"
                  onChange={() => undefined}
                  disabled
                />
                <Field
                  label="Secondary Button Label"
                  value={form.cta.secondaryButton.label}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      cta: {
                        ...p.cta,
                        secondaryButton: { ...p.cta.secondaryButton, label: v },
                      },
                    }))
                  }
                />
                <Field
                  label="Secondary Button Link"
                  value={form.cta.secondaryButton.href}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      cta: {
                        ...p.cta,
                        secondaryButton: { ...p.cta.secondaryButton, href: v },
                      },
                    }))
                  }
                />
              </div>
            )}
          </section>

          {/* Right: Live Section Preview Card */}
          <aside className="h-fit rounded-3xl border border-[#83a9d7]/50 bg-gradient-to-br from-white via-[#f7fafe] to-[#eef4fc] p-6 shadow-[0_12px_32px_rgba(16,36,61,0.06)] lg:col-span-5">
            <span className="inline-block rounded-full border border-[#83a9d7]/60 bg-white px-3 py-1 text-[11px] font-semibold tracking-wider text-[#3569a6] uppercase">
              {activeTab === "hero" && form.hero.badge}
              {activeTab === "overview" && form.overview.badge}
              {activeTab === "goals" && "COMPANY GOALS"}
              {activeTab === "values" && form.values.badge}
              {activeTab === "milestones" && form.milestones.badge}
              {activeTab === "culture" && form.culture.badge}
              {activeTab === "cta" && form.cta.badge}
            </span>

            <h3 className="mt-4 text-2xl font-bold leading-snug text-[#10243d]">
              {activeTab === "hero" && (
                <>
                  {form.hero.lineOne} {form.hero.lineTwo}{" "}
                  <span className="font-serif italic text-[#3569a6]">
                    {form.hero.highlightLine}
                  </span>{" "}
                  {form.hero.lineFour}
                </>
              )}
              {activeTab === "overview" && form.overview.title}
              {activeTab === "goals" && `${form.goals.length} Goal Cards`}
              {activeTab === "values" && form.values.title}
              {activeTab === "milestones" && form.milestones.title}
              {activeTab === "culture" && (
                <>
                  {form.culture.titleStart}
                  <span className="font-serif italic text-[#3569a6]">
                    {form.culture.titleHighlight}
                  </span>
                  {form.culture.titleEnd}
                </>
              )}
              {activeTab === "cta" && form.cta.title}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#64758a]">
              {activeTab === "hero" && form.hero.description}
              {activeTab === "overview" && form.overview.description}
              {activeTab === "goals" && (form.goals[0]?.description || "Vision & Mission cards.")}
              {activeTab === "values" && form.values.subtitle}
              {activeTab === "milestones" && form.milestones.subtitle}
              {activeTab === "culture" && form.culture.description}
              {activeTab === "cta" && form.cta.description}
            </p>

            {activeTab === "cta" && (
              <div className="mt-5 flex flex-wrap gap-2.5">
                <span className="rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white">
                  {stripTrailingArrow(form.cta.primaryButton.label) || "Start a Project"}
                </span>
                <span className="rounded-xl border border-[#83a9d7]/65 bg-white px-4 py-2 text-xs font-semibold text-[#10243d]">
                  {form.cta.secondaryButton.label}
                </span>
              </div>
            )}
          </aside>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase text-[#537ca9]">{label}</label>
      <input
        type="text"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2 text-sm outline-none focus:border-[#3569a6] disabled:cursor-not-allowed disabled:opacity-65"
      />
    </div>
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
    <div>
      <label className="block text-xs font-semibold uppercase text-[#537ca9]">{label}</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] p-3.5 text-sm outline-none focus:border-[#3569a6]"
      />
    </div>
  );
}