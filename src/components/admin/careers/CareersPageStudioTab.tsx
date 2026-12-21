"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";

type CareersSectionTab = "hero" | "culture" | "roles" | "hiring";

export interface CareersHeroContent {
  badge: string;
  headline: string;
  highlight: string;
  description: string;
  ctaLabel: string;
  locationLabel: string;
  studioSummary: string;
  stats: Array<{ id: string; value: string; label: string }>;
}

export interface CareersBenefitItem {
  id: string;
  code: string;
  title: string;
  description: string;
}

export interface CareersCultureContent {
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  benefits: CareersBenefitItem[];
}

export interface CareersJobItem {
  id: string;
  code: string;
  title: string;
  department: "Engineering" | "Design" | "Internship" | string;
  location: string;
  type: string;
  experience: string;
  summary: string;
  active: boolean;
}

export interface CareersHiringStage {
  id: string;
  stage: string;
  duration: string;
  title: string;
  description: string;
}

export interface CareersHiringContent {
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  stages: CareersHiringStage[];
}

export interface CareersCmsPayload {
  hero: CareersHeroContent;
  culture: CareersCultureContent;
  roles: {
    badge: string;
    title: string;
    highlight: string;
    subtitle: string;
    jobs: CareersJobItem[];
  };
  hiring: CareersHiringContent;
}

const DEFAULT_CAREERS_CMS: CareersCmsPayload = {
  hero: {
    badge: "CAREERS AT SYNTHBIT",
    headline: "Build Meaningful Software",
    highlight: "With Our Team",
    description:
      "Join engineers, designers, and problem-solvers in Butwal building modern web platforms, cloud systems, and data-driven products.",
    ctaLabel: "View Open Roles",
    locationLabel: "Butwal",
    studioSummary: "Craft · Clarity · Mentorship",
    stats: [
      { id: "s-1", value: "100%", label: "Mentorship & Growth Focus" },
      { id: "s-2", value: "Hybrid", label: "Butwal & Flexible Workflows" },
      { id: "s-3", value: "Real", label: "Production Client Projects" },
    ],
  },
  culture: {
    badge: "LIFE & CULTURE",
    title: "Why Grow Your",
    highlight: "Career",
    subtitle:
      "We value clean engineering, continuous learning, and supportive collaboration over rigid bureaucracy.",
    benefits: [
      {
        id: "b-1",
        code: "01",
        title: "Hands-On Production Impact",
        description:
          "Ship real features used by clients from your very first sprint with clear code reviews and ownership.",
      },
      {
        id: "b-2",
        code: "02",
        title: "Senior Engineering Mentorship",
        description:
          "Work closely with experienced developers who guide architecture, UI polish, and best practices daily.",
      },
      {
        id: "b-3",
        code: "03",
        title: "Modern Full-Stack Craft",
        description:
          "Build with React, Next.js, TypeScript, Tailwind CSS, Node.js, and cloud tools on clean codebases.",
      },
      {
        id: "b-4",
        code: "04",
        title: "Supportive & Collaborative Team",
        description:
          "Transparent communication, realistic timelines, and a welcoming studio environment in Butwal.",
      },
    ],
  },
  roles: {
    badge: "OPEN POSITIONS",
    title: "Current",
    highlight: "Opportunities",
    subtitle: "Filter by team and inspect full role details before applying.",
    jobs: [
      {
        id: "job-1",
        code: "SB-01",
        title: "Frontend Developer (React / Next.js)",
        department: "Engineering",
        location: "Butwal / Hybrid",
        type: "Full-Time",
        experience: "1–2 Years",
        summary:
          "Build responsive, accessible, high-craft web interfaces using React, Next.js, TypeScript, and Tailwind CSS.",
        active: true,
      },
      {
        id: "job-2",
        code: "SB-02",
        title: "Full-Stack Web Developer",
        department: "Engineering",
        location: "Butwal / Hybrid",
        type: "Full-Time",
        experience: "1–3 Years",
        summary:
          "Develop end-to-end web applications spanning modern frontends, Node.js APIs, and database architectures.",
        active: true,
      },
      {
        id: "job-3",
        code: "SB-03",
        title: "UI/UX & Brand Designer",
        department: "Design",
        location: "Butwal / Hybrid",
        type: "Full-Time",
        experience: "1+ Years",
        summary:
          "Design intuitive user journeys, cohesive design systems, and crisp brand visuals for web and mobile products.",
        active: true,
      },
      {
        id: "job-4",
        code: "SB-04",
        title: "Software Engineering Intern",
        department: "Internship",
        location: "Butwal (On-Site)",
        type: "Internship",
        experience: "Freshers / Final Year",
        summary:
          "Kickstart your engineering career working alongside senior mentors on real client codebases and UI systems.",
        active: true,
      },
    ],
  },
  hiring: {
    badge: "HOW WE HIRE",
    title: "Simple,",
    highlight: "Transparent",
    subtitle:
      "We respect your time and keep every stage clear, practical, and conversational.",
    stages: [
      {
        id: "st-1",
        stage: "01",
        duration: "2–3 Days",
        title: "Application & Portfolio Review",
        description:
          "Share your resume, GitHub, or portfolio. Our team reviews your past projects and practical skills carefully.",
      },
      {
        id: "st-2",
        stage: "02",
        duration: "25 Mins",
        title: "Introductory Conversation",
        description:
          "A relaxed chat to learn about your background, career goals, and answer your questions about SynthBit.",
      },
      {
        id: "st-3",
        stage: "03",
        duration: "1–2 Days",
        title: "Practical Task & Tech Chat",
        description:
          "Complete a focused, real-world mini assignment and walk us through your decisions with our engineers.",
      },
      {
        id: "st-4",
        stage: "04",
        duration: "Same Week",
        title: "Final Offer & Onboarding",
        description:
          "Receive clear feedback, a transparent offer, and a structured onboarding plan for your first week.",
      },
    ],
  },
};

const TABS: Array<{
  id: CareersSectionTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "hero", label: "Hero", icon: Sparkles },
  { id: "culture", label: "Life & Culture", icon: Users },
  { id: "roles", label: "Open Roles", icon: Briefcase },
  { id: "hiring", label: "Hiring Process", icon: GitBranch },
];

function stripTrailingArrow(value: string): string {
  return value.replace(/\s*(?:->|→|⟶|➔)\s*$/u, "").trim();
}

function normalizeCareersPayload(raw: Record<string, unknown>): CareersCmsPayload {
  const heroRaw = (raw.hero as Partial<CareersHeroContent>) ?? {};
  const cultureRaw = (raw.culture as Partial<CareersCultureContent>) ?? {};
  const rolesRaw = (raw.roles as Partial<CareersCmsPayload["roles"]>) ?? {};
  const hiringRaw = (raw.hiring as Partial<CareersHiringContent>) ?? {};

  const jobs: CareersJobItem[] = Array.isArray(rolesRaw.jobs)
    ? rolesRaw.jobs.map((j, idx) => {
        const rec = (j as Partial<CareersJobItem> & { _id?: string }) ?? {};
        return {
          id: rec.id || rec._id || `job-${idx + 1}`,
          code: typeof rec.code === "string" ? rec.code : `SB-0${idx + 1}`,
          title: typeof rec.title === "string" ? rec.title : "",
          department:
            typeof rec.department === "string" ? rec.department : "Engineering",
          location:
            typeof rec.location === "string" ? rec.location : "Butwal / Hybrid",
          type: typeof rec.type === "string" ? rec.type : "Full-Time",
          experience:
            typeof rec.experience === "string" ? rec.experience : "1+ Years",
          summary: typeof rec.summary === "string" ? rec.summary : "",
          active: typeof rec.active === "boolean" ? rec.active : true,
        };
      })
    : DEFAULT_CAREERS_CMS.roles.jobs;

  return {
    hero: {
      ...DEFAULT_CAREERS_CMS.hero,
      ...heroRaw,
      ctaLabel:
        stripTrailingArrow(heroRaw.ctaLabel ?? DEFAULT_CAREERS_CMS.hero.ctaLabel) ||
        "View Open Roles",
      stats:
        Array.isArray(heroRaw.stats) && heroRaw.stats.length > 0
          ? heroRaw.stats
          : DEFAULT_CAREERS_CMS.hero.stats,
    },
    culture: {
      ...DEFAULT_CAREERS_CMS.culture,
      ...cultureRaw,
      benefits:
        Array.isArray(cultureRaw.benefits) && cultureRaw.benefits.length > 0
          ? cultureRaw.benefits
          : DEFAULT_CAREERS_CMS.culture.benefits,
    },
    roles: {
      ...DEFAULT_CAREERS_CMS.roles,
      ...rolesRaw,
      jobs,
    },
    hiring: {
      ...DEFAULT_CAREERS_CMS.hiring,
      ...hiringRaw,
      stages:
        Array.isArray(hiringRaw.stages) && hiringRaw.stages.length > 0
          ? hiringRaw.stages
          : DEFAULT_CAREERS_CMS.hiring.stages,
    },
  };
}

export function CareersPageStudioTab() {
  const [activeTab, setActiveTab] = useState<CareersSectionTab>("hero");
  const [form, setForm] = useState<CareersCmsPayload>(DEFAULT_CAREERS_CMS);
  const [snapshot, setSnapshot] = useState<CareersCmsPayload>(DEFAULT_CAREERS_CMS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3000);
  };

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/careers/content", {
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        setError(
          data?.message || `Failed to load Careers CMS content (${res.status}).`
        );
        return;
      }
      const source = data?.content ?? data?.careers ?? data?.data;
      if (source && typeof source === "object") {
        const normalized = normalizeCareersPayload(
          source as Record<string, unknown>
        );
        setForm(normalized);
        setSnapshot(normalized);
      }
    } catch {
      setError("Network error while loading /api/careers/content.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const cleaned: CareersCmsPayload = {
      ...form,
      hero: {
        ...form.hero,
        ctaLabel:
          stripTrailingArrow(form.hero.ctaLabel) || "View Open Roles",
      },
    };
    try {
      const res = await fetch("/api/careers/content", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleaned),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        setError(
          data?.message || `Failed to publish Careers CMS (${res.status}).`
        );
        return;
      }
      const updated = data?.content ?? data?.careers ?? data?.data;
      const finalDoc =
        updated && typeof updated === "object"
          ? normalizeCareersPayload(updated as Record<string, unknown>)
          : cleaned;
      setForm(finalDoc);
      setSnapshot(finalDoc);
      notify("Careers page sections published to MongoDB.");
    } catch {
      setError("Network error while saving /api/careers/content.");
    } finally {
      setSaving(false);
    }
  };

  const activeMeta = useMemo(
    () => TABS.find((t) => t.id === activeTab) ?? TABS[0],
    [activeTab]
  );

  return (
    <form onSubmit={handlePublish} className="space-y-4">
      <div className="flex flex-col gap-4 rounded-3xl border border-[#83a9d7]/50 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.06)] lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="rounded-full border border-[#dce6f2] bg-[#f4f7fb] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#537ca9]">
            CAREERS-PAGE
          </span>
          <h2 className="mt-1.5 text-xl font-extrabold tracking-tight text-[#10243d] sm:text-2xl">
            Careers Page Studio
          </h2>
          <p className="mt-0.5 text-sm text-[#64758a]">
            Live multi-section editor for Hero, Life &amp; Culture, Open Roles, and Hiring Process.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/careers"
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
              setForm(snapshot);
              notify("Reverted unsaved Careers CMS edits.");
            }}
            disabled={loading || saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc] disabled:opacity-50 sm:text-sm"
          >
            <RotateCcw className="h-4 w-4 text-[#3569a6]" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={loadContent}
            disabled={loading || saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc] disabled:opacity-50 sm:text-sm"
            title="Reload from MongoDB"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#3569a6] ${loading ? "animate-spin" : ""}`}
            />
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
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#dce6f2] bg-white p-2 shadow-[0_6px_20px_rgba(16,36,61,0.04)]">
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
      </div>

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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-3xl border border-[#83a9d7]/50 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.05)] sm:p-6 lg:col-span-7">
          <h3 className="text-lg font-bold text-[#10243d]">
            {activeMeta.label} Content
          </h3>

          {activeTab === "hero" && (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                label="Badge"
                value={form.hero.badge}
                onChange={(v) =>
                  setForm((p) => ({ ...p, hero: { ...p.hero, badge: v } }))
                }
              />
              <Input
                label="CTA Button Label"
                value={form.hero.ctaLabel}
                onChange={(v) =>
                  setForm((p) => ({
                    ...p,
                    hero: { ...p.hero, ctaLabel: stripTrailingArrow(v) },
                  }))
                }
              />
              <Input
                label="Headline"
                value={form.hero.headline}
                onChange={(v) =>
                  setForm((p) => ({ ...p, hero: { ...p.hero, headline: v } }))
                }
              />
              <Input
                label="Highlight Text"
                value={form.hero.highlight}
                onChange={(v) =>
                  setForm((p) => ({ ...p, hero: { ...p.hero, highlight: v } }))
                }
              />
              <Input
                label="Location Tag"
                value={form.hero.locationLabel}
                onChange={(v) =>
                  setForm((p) => ({
                    ...p,
                    hero: { ...p.hero, locationLabel: v },
                  }))
                }
              />
              <Input
                label="Studio Snapshot Summary"
                value={form.hero.studioSummary}
                onChange={(v) =>
                  setForm((p) => ({
                    ...p,
                    hero: { ...p.hero, studioSummary: v },
                  }))
                }
              />
              <div className="sm:col-span-2">
                <Textarea
                  label="Description"
                  value={form.hero.description}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      hero: { ...p.hero, description: v },
                    }))
                  }
                />
              </div>
            </div>
          )}

          {activeTab === "culture" && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Badge"
                  value={form.culture.badge}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      culture: { ...p.culture, badge: v },
                    }))
                  }
                />
                <Input
                  label="Highlight Word"
                  value={form.culture.highlight}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      culture: { ...p.culture, highlight: v },
                    }))
                  }
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Title"
                    value={form.culture.title}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        culture: { ...p.culture, title: v },
                      }))
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Textarea
                    label="Subtitle"
                    value={form.culture.subtitle}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        culture: { ...p.culture, subtitle: v },
                      }))
                    }
                  />
                </div>
              </div>

              {form.culture.benefits.map((b, idx) => (
                <div
                  key={b.id}
                  className="space-y-2 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-3.5"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                    <Input
                      label="Code"
                      value={b.code}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          culture: {
                            ...p.culture,
                            benefits: p.culture.benefits.map((item, i) =>
                              i === idx ? { ...item, code: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <div className="sm:col-span-3">
                      <Input
                        label={`Benefit #${idx + 1} Title`}
                        value={b.title}
                        onChange={(v) =>
                          setForm((p) => ({
                            ...p,
                            culture: {
                              ...p.culture,
                              benefits: p.culture.benefits.map((item, i) =>
                                i === idx ? { ...item, title: v } : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <Textarea
                    label="Description"
                    value={b.description}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        culture: {
                          ...p.culture,
                          benefits: p.culture.benefits.map((item, i) =>
                            i === idx ? { ...item, description: v } : item
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === "roles" && (
            <div className="mt-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#64758a]">
                  Manage open roles displayed under Current Opportunities.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      roles: {
                        ...p.roles,
                        jobs: [
                          ...p.roles.jobs,
                          {
                            id: `job-${Date.now()}`,
                            code: `SB-0${p.roles.jobs.length + 1}`,
                            title: "",
                            department: "Engineering",
                            location: "Butwal / Hybrid",
                            type: "Full-Time",
                            experience: "1+ Years",
                            summary: "",
                            active: true,
                          },
                        ],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#83a9d7]/60 bg-[#eef4fc] px-3 py-1.5 text-xs font-semibold text-[#10243d]"
                >
                  <Plus className="h-3.5 w-3.5 text-[#3569a6]" />
                  <span>Add Role</span>
                </button>
              </div>

              {form.roles.jobs.map((job, idx) => (
                <div
                  key={job.id}
                  className="space-y-2.5 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#3569a6]">
                      {job.code || `ROLE #${idx + 1}`}
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10243d]">
                        <input
                          type="checkbox"
                          checked={job.active}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              roles: {
                                ...p.roles,
                                jobs: p.roles.jobs.map((item, i) =>
                                  i === idx
                                    ? { ...item, active: e.target.checked }
                                    : item
                                ),
                              },
                            }))
                          }
                        />
                        <span>Active</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            roles: {
                              ...p.roles,
                              jobs: p.roles.jobs.filter((_, i) => i !== idx),
                            },
                          }))
                        }
                        className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <Input
                      label="Code"
                      value={job.code}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          roles: {
                            ...p.roles,
                            jobs: p.roles.jobs.map((item, i) =>
                              i === idx ? { ...item, code: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <div className="sm:col-span-2">
                      <Input
                        label="Role Title"
                        value={job.title}
                        onChange={(v) =>
                          setForm((p) => ({
                            ...p,
                            roles: {
                              ...p.roles,
                              jobs: p.roles.jobs.map((item, i) =>
                                i === idx ? { ...item, title: v } : item
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <Input
                      label="Department"
                      value={job.department}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          roles: {
                            ...p.roles,
                            jobs: p.roles.jobs.map((item, i) =>
                              i === idx ? { ...item, department: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <Input
                      label="Location & Mode"
                      value={job.location}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          roles: {
                            ...p.roles,
                            jobs: p.roles.jobs.map((item, i) =>
                              i === idx ? { ...item, location: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <Input
                      label="Experience"
                      value={job.experience}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          roles: {
                            ...p.roles,
                            jobs: p.roles.jobs.map((item, i) =>
                              i === idx ? { ...item, experience: v } : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <Textarea
                    label="Role Summary"
                    value={job.summary}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        roles: {
                          ...p.roles,
                          jobs: p.roles.jobs.map((item, i) =>
                            i === idx ? { ...item, summary: v } : item
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === "hiring" && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Badge"
                  value={form.hiring.badge}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      hiring: { ...p.hiring, badge: v },
                    }))
                  }
                />
                <Input
                  label="Highlight Word"
                  value={form.hiring.highlight}
                  onChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      hiring: { ...p.hiring, highlight: v },
                    }))
                  }
                />
                <div className="sm:col-span-2">
                  <Input
                    label="Title"
                    value={form.hiring.title}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        hiring: { ...p.hiring, title: v },
                      }))
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <Textarea
                    label="Subtitle"
                    value={form.hiring.subtitle}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        hiring: { ...p.hiring, subtitle: v },
                      }))
                    }
                  />
                </div>
              </div>

              {form.hiring.stages.map((st, idx) => (
                <div
                  key={st.id}
                  className="space-y-2 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-3.5"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <Input
                      label="Stage #"
                      value={st.stage}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          hiring: {
                            ...p.hiring,
                            stages: p.hiring.stages.map((item, i) =>
                              i === idx ? { ...item, stage: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <Input
                      label="Duration Pill"
                      value={st.duration}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          hiring: {
                            ...p.hiring,
                            stages: p.hiring.stages.map((item, i) =>
                              i === idx ? { ...item, duration: v } : item
                            ),
                          },
                        }))
                      }
                    />
                    <Input
                      label="Title"
                      value={st.title}
                      onChange={(v) =>
                        setForm((p) => ({
                          ...p,
                          hiring: {
                            ...p.hiring,
                            stages: p.hiring.stages.map((item, i) =>
                              i === idx ? { ...item, title: v } : item
                            ),
                          },
                        }))
                      }
                    />
                  </div>
                  <Textarea
                    label="Description"
                    value={st.description}
                    onChange={(v) =>
                      setForm((p) => ({
                        ...p,
                        hiring: {
                          ...p.hiring,
                          stages: p.hiring.stages.map((item, i) =>
                            i === idx ? { ...item, description: v } : item
                          ),
                        },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="h-fit rounded-3xl border border-[#83a9d7]/50 bg-gradient-to-br from-white via-[#f7fafe] to-[#eef4fc] p-6 shadow-[0_12px_32px_rgba(16,36,61,0.06)] lg:col-span-5">
          <span className="inline-block rounded-full border border-[#83a9d7]/60 bg-white px-3 py-1 text-[11px] font-semibold tracking-wider text-[#3569a6] uppercase">
            {activeTab === "hero" && form.hero.badge}
            {activeTab === "culture" && form.culture.badge}
            {activeTab === "roles" && form.roles.badge}
            {activeTab === "hiring" && form.hiring.badge}
          </span>

          <h3 className="mt-4 text-2xl font-bold leading-snug text-[#10243d]">
            {activeTab === "hero" && (
              <>
                {form.hero.headline}{" "}
                <span className="font-serif italic text-[#3569a6]">
                  {form.hero.highlight}
                </span>
              </>
            )}
            {activeTab === "culture" && (
              <>
                {form.culture.title}{" "}
                <span className="font-serif italic text-[#3569a6]">
                  {form.culture.highlight}
                </span>
              </>
            )}
            {activeTab === "roles" && (
              <>
                {form.roles.title}{" "}
                <span className="font-serif italic text-[#3569a6]">
                  {form.roles.highlight}
                </span>{" "}
                ({form.roles.jobs.filter((j) => j.active).length} active)
              </>
            )}
            {activeTab === "hiring" && (
              <>
                {form.hiring.title}{" "}
                <span className="font-serif italic text-[#3569a6]">
                  {form.hiring.highlight}
                </span>{" "}
                Hiring Process
              </>
            )}
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-[#64758a]">
            {activeTab === "hero" && form.hero.description}
            {activeTab === "culture" && form.culture.subtitle}
            {activeTab === "roles" && form.roles.subtitle}
            {activeTab === "hiring" && form.hiring.subtitle}
          </p>

          {activeTab === "hero" && (
            <div className="mt-5 flex items-center gap-3">
              <span className="rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white">
                {stripTrailingArrow(form.hero.ctaLabel) || "View Open Roles"}
              </span>
              <span className="rounded-full border border-[#c6d8ec] bg-white px-3 py-1 text-xs font-semibold text-[#3569a6]">
                {form.hero.locationLabel}
              </span>
            </div>
          )}
        </aside>
      </div>
    </form>
  );
}

function Input({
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
      <label className="block text-xs font-semibold uppercase text-[#537ca9]">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#3569a6]"
      />
    </div>
  );
}

function Textarea({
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
      <label className="block text-xs font-semibold uppercase text-[#537ca9]">
        {label}
      </label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-[#c6d8ec] bg-white p-3.5 text-sm outline-none focus:border-[#3569a6]"
      />
    </div>
  );
}