"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Check,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  GitBranch,
  Layers,
  MapPin,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  DEFAULT_CAREERS_CONTENT,
  type CareersPageContentPayload,
} from "../../../lib/careerscontent";

type StudioSection = "hero" | "culture" | "roles" | "hiring";

type HeroPayload = CareersPageContentPayload["hero"] & {
  stats?: Array<{ value: string; label: string }>;
  snapshotNote?: string;
};

type CultureItem = CareersPageContentPayload["culture"][number];
type RoleItem = CareersPageContentPayload["roles"][number];
type HiringStep = CareersPageContentPayload["hiring"][number];

type ToastItem = {
  id: number;
  tone: "success" | "error" | "info";
  title: string;
  message: string;
};

const DEFAULT_HERO_STATS = [
  { value: "100%", label: "Mentorship & Growth Focus" },
  { value: "Hybrid", label: "Butwal & Flexible Workflows" },
  { value: "Real", label: "Production Client Projects" },
];

const FALLBACK_SNAPSHOT_ROLES = [
  {
    code: "SB-01",
    title: "Frontend Developer (React ...",
    meta: "Engineering · Full-Time",
    location: "Butwal / Hybrid",
    icon: "code" as const,
  },
  {
    code: "SB-02",
    title: "Full-Stack Web Developer",
    meta: "Engineering · Full-Time",
    location: "Butwal / Hybrid",
    icon: "layers" as const,
  },
  {
    code: "SB-03",
    title: "UI/UX & Brand Designer",
    meta: "Design · Full-Time",
    location: "Butwal / Hybrid",
    icon: "design" as const,
  },
];

export function CareersPageStudioTab() {
  const [section, setSection] = useState<StudioSection>("hero");
  const [content, setContent] = useState<CareersPageContentPayload>(
    DEFAULT_CAREERS_CONTENT
  );
  const [, setSavedSnapshot] = useState<CareersPageContentPayload>(
    DEFAULT_CAREERS_CONTENT
  );
  const [heroModalOpen, setHeroModalOpen] = useState(false);
  const [heroDraft, setHeroDraft] = useState<HeroPayload>(
    DEFAULT_CAREERS_CONTENT.hero as HeroPayload
  );

  const [cultureModal, setCultureModal] = useState<{
    index: number;
    draft: CultureItem;
  } | null>(null);
  const [roleModal, setRoleModal] = useState<{
    index: number;
    draft: RoleItem;
  } | null>(null);
  const [hiringModal, setHiringModal] = useState<{
    index: number;
    draft: HiringStep;
  } | null>(null);

  const [showPreview, setShowPreview] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeqRef = useRef(1);

  const pushToast = useCallback(
    (tone: ToastItem["tone"], title: string, message: string) => {
      const id = toastSeqRef.current++;
      setToasts((prev) => [...prev, { id, tone, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadContent = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/careers/content", {
        credentials: "include",
        cache: "no-store",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        pushToast(
          "error",
          "Load Failed",
          data?.message || `Failed to load Careers CMS content (${res.status}).`
        );
        return;
      }
      const next: CareersPageContentPayload = {
        hero: { ...DEFAULT_CAREERS_CONTENT.hero, ...(data.content?.hero ?? {}) },
        culture: Array.isArray(data.content?.culture)
          ? data.content.culture
          : DEFAULT_CAREERS_CONTENT.culture,
        roles: Array.isArray(data.content?.roles)
          ? data.content.roles
          : DEFAULT_CAREERS_CONTENT.roles,
        hiring: Array.isArray(data.content?.hiring)
          ? data.content.hiring
          : DEFAULT_CAREERS_CONTENT.hiring,
      };
      setContent(next);
      setSavedSnapshot(next);
    } catch {
      pushToast(
        "error",
        "Network Error",
        "Could not load Careers CMS content."
      );
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const updateHeroInline = (field: keyof HeroPayload, value: string) => {
    setContent((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        [field]: value,
      },
    }));
  };

  const openHeroModal = () => {
    setHeroDraft({ ...(content.hero as HeroPayload) });
    setHeroModalOpen(true);
  };

  const applyHeroModal = () => {
    setContent((prev) => ({
      ...prev,
      hero: { ...prev.hero, ...heroDraft },
    }));
    setHeroModalOpen(false);
    pushToast(
      "info",
      "Draft Updated",
      "Hero changes staged. Click Publish All to update MongoDB and public site."
    );
  };

  const handlePublishAll = async () => {
    setSaving(true);
    try {
      const payload: CareersPageContentPayload = {
        hero: {
          badge: content.hero.badge,
          headline: content.hero.headline,
          highlightText: content.hero.highlightText,
          description: content.hero.description,
          ctaLabel: content.hero.ctaLabel,
          locationTag: content.hero.locationTag,
          snapshotSummary: content.hero.snapshotSummary,
        },
        culture: content.culture,
        roles: content.roles,
        hiring: content.hiring,
      };

      const res = await fetch("/api/careers/content", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        pushToast(
          "error",
          "Publish Failed",
          data?.message || `Publish failed (${res.status}).`
        );
        return;
      }
      const next: CareersPageContentPayload = data.content
        ? {
            hero: {
              ...DEFAULT_CAREERS_CONTENT.hero,
              ...(data.content.hero ?? payload.hero),
            },
            culture: Array.isArray(data.content.culture)
              ? data.content.culture
              : payload.culture,
            roles: Array.isArray(data.content.roles)
              ? data.content.roles
              : payload.roles,
            hiring: Array.isArray(data.content.hiring)
              ? data.content.hiring
              : payload.hiring,
          }
        : payload;
      setContent(next);
      setSavedSnapshot(next);
      setHeroModalOpen(false);
      setCultureModal(null);
      setRoleModal(null);
      setHiringModal(null);
      pushToast(
        "success",
        "Success",
        "Careers changes published to MongoDB and public site."
      );
    } catch {
      pushToast(
        "error",
        "Network Error",
        "Could not publish Careers CMS content."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      const res = await fetch("/api/careers/content", {
        method: "DELETE",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        pushToast(
          "error",
          "Reset Failed",
          data?.message || `Reset failed (${res.status}).`
        );
        return;
      }
      const next: CareersPageContentPayload = data.content
        ? {
            hero: {
              ...DEFAULT_CAREERS_CONTENT.hero,
              ...(data.content.hero ?? DEFAULT_CAREERS_CONTENT.hero),
            },
            culture: Array.isArray(data.content.culture)
              ? data.content.culture
              : DEFAULT_CAREERS_CONTENT.culture,
            roles: Array.isArray(data.content.roles)
              ? data.content.roles
              : DEFAULT_CAREERS_CONTENT.roles,
            hiring: Array.isArray(data.content.hiring)
              ? data.content.hiring
              : DEFAULT_CAREERS_CONTENT.hiring,
          }
        : DEFAULT_CAREERS_CONTENT;
      setContent(next);
      setSavedSnapshot(next);
      setHeroModalOpen(false);
      setCultureModal(null);
      setRoleModal(null);
      setHiringModal(null);
      pushToast(
        "success",
        "Reset & Published",
        "Hero reset in MongoDB and public site."
      );
    } catch {
      pushToast(
        "error",
        "Network Error",
        "Could not reset Careers CMS content."
      );
    } finally {
      setResetting(false);
    }
  };

  const hero = content.hero as HeroPayload;
  const heroStats =
    Array.isArray(hero.stats) && hero.stats.length > 0
      ? hero.stats.slice(0, 3)
      : DEFAULT_HERO_STATS;

  const snapshotRoles =
    Array.isArray(content.roles) && content.roles.length > 0
      ? content.roles.slice(0, 3).map((role, idx) => ({
          code: role.code || `SB-0${idx + 1}`,
          title: role.title || FALLBACK_SNAPSHOT_ROLES[idx]?.title || "Open Role",
          meta:
            [role.department, role.type].filter(Boolean).join(" · ") ||
            "Engineering · Full-Time",
          location: role.location || hero.locationTag || "Butwal / Hybrid",
          icon:
            idx === 0
              ? ("code" as const)
              : idx === 1
                ? ("layers" as const)
                : ("design" as const),
        }))
      : FALLBACK_SNAPSHOT_ROLES;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void handlePublishAll();
      }}
      className="space-y-4"
    >
      <div className="flex flex-col gap-4 rounded-3xl border border-[#83a9d7]/50 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.06)] lg:flex-row lg:items-center lg:justify-between">
        <div>
          <span className="inline-flex rounded-full border border-[#c6d8ec] bg-[#f7fafe] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#3569a6] uppercase">
            CAREERS-PAGE
          </span>
          <h2 className="mt-1.5 text-xl font-extrabold text-[#10243d]">
            Careers Page Studio
          </h2>
          <p className="text-sm text-[#64758a]">
            Edit Hero, Life &amp; Culture, Open Roles, and Hiring Process live in
            MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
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
            href="/careers"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
          >
            <span>Preview</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            onClick={() => void handleReset()}
            disabled={saving || resetting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc] disabled:opacity-60"
          >
            <RotateCcw
              className={`h-3.5 w-3.5 ${resetting ? "animate-spin" : ""}`}
            />
            <span>{resetting ? "Resetting..." : "Reset"}</span>
          </button>
          <button
            type="button"
            onClick={() => void loadContent()}
            disabled={loading || saving || resetting}
            aria-label="Reload CMS content"
            className="inline-flex cursor-pointer items-center rounded-xl border border-[#c6d8ec] bg-white p-2 text-[#10243d] hover:bg-[#eef4fc] disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="submit"
            disabled={saving || resetting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d2038] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Publishing..." : "Publish All"}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#dce6f2] bg-white p-2">
        {(
          [
            ["hero", "Hero", Sparkles],
            ["culture", "Life & Culture", Users],
            ["roles", "Open Roles", Briefcase],
            ["hiring", "Hiring Process", GitBranch],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
              section === id
                ? "bg-[#10243d] text-white"
                : "text-[#4c617a] hover:bg-[#eef4fc]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {section === "hero" && (
        <div
          className={`grid gap-4 ${
            showPreview
              ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]"
              : "grid-cols-1"
          }`}
        >
          <div className="space-y-4 rounded-3xl border border-[#83a9d7]/45 bg-white p-5 shadow-[0_12px_32px_rgba(16,36,61,0.05)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#10243d]">
                  Hero Section
                </h3>
                <p className="text-xs text-[#64758a]">
                  Edit inline right here or open the Edit form, then click Publish
                  All.
                </p>
              </div>
              <button
                type="button"
                onClick={openHeroModal}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] px-3.5 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#e6f0fa]"
              >
                <Pencil className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Edit</span>
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <InlineField
                label="Badge"
                value={hero.badge}
                onChange={(v) => updateHeroInline("badge", v)}
              />
              <InlineField
                label="CTA Button Label"
                value={hero.ctaLabel}
                onChange={(v) => updateHeroInline("ctaLabel", v)}
              />
              <InlineField
                label="Headline"
                value={hero.headline}
                onChange={(v) => updateHeroInline("headline", v)}
              />
              <InlineField
                label="Highlight Text"
                value={hero.highlightText}
                onChange={(v) => updateHeroInline("highlightText", v)}
              />
              <InlineField
                label="Location Tag"
                value={hero.locationTag}
                onChange={(v) => updateHeroInline("locationTag", v)}
              />
              <InlineField
                label="Studio Snapshot Summary"
                value={hero.snapshotSummary}
                onChange={(v) => updateHeroInline("snapshotSummary", v)}
              />
              <div className="sm:col-span-2">
                <label className="block rounded-2xl border border-[#e5edf6] bg-[#f9fbfe] px-3.5 py-2.5">
                  <span className="text-[10px] font-bold tracking-wider text-[#64758a] uppercase">
                    Description
                  </span>
                  <textarea
                    rows={3}
                    value={hero.description}
                    onChange={(e) =>
                      updateHeroInline("description", e.target.value)
                    }
                    className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-white px-3 py-2 text-sm text-[#10243d] outline-none focus:border-[#3569a6]"
                  />
                </label>
              </div>
            </div>
          </div>

          {showPreview && (
            <div className="rounded-3xl border border-[#83a9d7]/45 bg-gradient-to-br from-[#f6f9fd] via-white to-[#eef5fc] p-5 shadow-[0_12px_32px_rgba(16,36,61,0.05)]">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                  LIVE PREVIEW · HERO
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full border border-[#dce6f2] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#4c617a]">
                    {content.roles.length} Roles
                  </span>
                  <span className="rounded-full border border-[#dce6f2] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#4c617a]">
                    {content.culture.length} Pillars
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  {hero.badge && (
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d6e4f2] bg-white px-3 py-1 text-[10px] font-semibold tracking-wider text-[#4c617a] uppercase">
                      <Sparkles className="h-3 w-3 text-[#3569a6]" />
                      <span>{hero.badge}</span>
                    </div>
                  )}

                  <h4 className="font-[Georgia,serif] text-2xl leading-[1.12] font-bold text-[#10243d] sm:text-3xl">
                    {hero.headline}{" "}
                    {hero.highlightText && (
                      <span className="block text-[#295c96] underline decoration-[#9dc0e6] decoration-2 underline-offset-4">
                        {hero.highlightText}
                      </span>
                    )}
                  </h4>

                  {hero.description && (
                    <p className="text-xs leading-relaxed text-[#64758a] sm:text-sm">
                      {hero.description}
                    </p>
                  )}

                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white">
                      <span>{hero.ctaLabel || "View Open Roles"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {heroStats.map((stat, idx) => (
                      <div
                        key={`${stat.label}-${idx}`}
                        className="rounded-xl border border-[#dce8f4] bg-white/95 p-2.5"
                      >
                        <div className="font-[Georgia,serif] text-sm font-bold text-[#10243d]">
                          {stat.value}
                        </div>
                        <div className="mt-0.5 text-[10px] leading-tight text-[#64758a]">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-[#dce8f4] bg-white p-3.5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="text-[9px] font-bold tracking-widest text-[#64758a] uppercase">
                          Studio Snapshot
                        </div>
                        <div className="truncate text-[11px] font-semibold text-[#10243d]">
                          {hero.snapshotSummary ||
                            "Craft · Clarity · Mentorship"}
                        </div>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#dce8f4] bg-[#f8fbfe] px-2 py-0.5 text-[10px] text-[#4c617a]">
                        <MapPin className="h-2.5 w-2.5 text-[#3569a6]" />
                        <span>{hero.locationTag || "Butwal"}</span>
                      </span>
                    </div>

                    <div className="space-y-2">
                      {snapshotRoles.map((role) => (
                        <div
                          key={role.code}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#e6eff8] bg-[#fbfdff] px-2.5 py-2"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#dce8f4] bg-[#f4f8fd] text-[#3569a6]">
                              {role.icon === "code" ? (
                                <Code2 className="h-3.5 w-3.5" />
                              ) : role.icon === "layers" ? (
                                <Layers className="h-3.5 w-3.5" />
                              ) : (
                                <Palette className="h-3.5 w-3.5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <span className="inline-block rounded bg-[#10243d] px-1 py-0.5 font-mono text-[8px] font-bold text-white">
                                {role.code}
                              </span>
                              <div className="truncate text-[11px] font-bold text-[#10243d]">
                                {role.title}
                              </div>
                              <div className="truncate text-[9px] text-[#64758a]">
                                {role.meta}
                              </div>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full border border-[#dce8f4] bg-white px-1.5 py-0.5 text-[9px] text-[#4c617a]">
                            {role.location}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-2.5 flex items-center justify-between gap-1.5 rounded-xl border border-[#e6eff8] bg-[#f7fafe] px-2.5 py-2 text-[10px] text-[#4c617a]">
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3 w-3 shrink-0 text-[#3569a6]" />
                        <span>
                          {hero.snapshotNote ??
                            "Code reviews, pair debugging & direct team feedback"}
                        </span>
                      </div>
                      <Code2 className="h-3 w-3 shrink-0 text-[#64758a]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {section === "culture" && (
        <div className="space-y-3 rounded-3xl border border-[#83a9d7]/45 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#10243d]">
              Life &amp; Culture
            </h3>
            <button
              type="button"
              onClick={() => {
                const newItem: CultureItem = {
                  id: `cul-${Date.now()}`,
                  title: "New Culture Pillar",
                  description: "Details coming soon.",
                };
                setContent((c) => ({ ...c, culture: [...c.culture, newItem] }));
                setCultureModal({
                  index: content.culture.length,
                  draft: newItem,
                });
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#c6d8ec] px-3 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>
          {content.culture.map((item, idx) => (
            <div
              key={item.id || idx}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#e5edf6] p-3.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#10243d]">
                  {item.title || "Untitled Pillar"}
                </div>
                <div className="text-xs text-[#64758a]">
                  {item.description || "No description"}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCultureModal({ index: idx, draft: { ...item } })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#e6f0fa]"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#3569a6]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setContent((c) => ({
                      ...c,
                      culture: c.culture.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Delete culture item"
                  className="cursor-pointer rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === "roles" && (
        <div className="space-y-3 rounded-3xl border border-[#83a9d7]/45 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#10243d]">Open Roles</h3>
            <button
              type="button"
              onClick={() => {
                const newRole: RoleItem = {
                  id: `role-${Date.now()}`,
                  code: `SB-0${content.roles.length + 1}`,
                  title: "New Role",
                  department: "Engineering",
                  location: "Butwal / Hybrid",
                  type: "Full-Time",
                  summary: "Role summary coming soon.",
                };
                setContent((c) => ({ ...c, roles: [...c.roles, newRole] }));
                setRoleModal({ index: content.roles.length, draft: newRole });
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#c6d8ec] px-3 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Role
            </button>
          </div>
          {content.roles.map((role, idx) => (
            <div
              key={role.id || idx}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#e5edf6] p-3.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#10243d] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {role.code}
                  </span>
                  <span className="text-sm font-bold text-[#10243d]">
                    {role.title || "Untitled Role"}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-[#64758a]">
                  {[role.department, role.type, role.location]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRoleModal({ index: idx, draft: { ...role } })}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#e6f0fa]"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#3569a6]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setContent((c) => ({
                      ...c,
                      roles: c.roles.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Delete role"
                  className="cursor-pointer rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === "hiring" && (
        <div className="space-y-3 rounded-3xl border border-[#83a9d7]/45 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#10243d]">
              Hiring Process
            </h3>
            <button
              type="button"
              onClick={() => {
                const newStep: HiringStep = {
                  id: `step-${Date.now()}`,
                  step: `0${content.hiring.length + 1}`,
                  title: "New Stage",
                  description: "Step details coming soon.",
                };
                setContent((c) => ({ ...c, hiring: [...c.hiring, newStep] }));
                setHiringModal({
                  index: content.hiring.length,
                  draft: newStep,
                });
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#c6d8ec] px-3 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
            >
              <Plus className="h-3.5 w-3.5" /> Add Step
            </button>
          </div>
          {content.hiring.map((step, idx) => (
            <div
              key={step.id || idx}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#e5edf6] p-3.5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#eef4fc] px-2 py-0.5 font-mono text-[11px] font-bold text-[#3569a6]">
                    {step.step}
                  </span>
                  <span className="text-sm font-bold text-[#10243d]">
                    {step.title || "Untitled Stage"}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-[#64758a]">
                  {step.description || "No description"}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setHiringModal({ index: idx, draft: { ...step } })
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1.5 text-xs font-semibold text-[#10243d] hover:bg-[#e6f0fa]"
                >
                  <Pencil className="h-3.5 w-3.5 text-[#3569a6]" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setContent((c) => ({
                      ...c,
                      hiring: c.hiring.filter((_, i) => i !== idx),
                    }))
                  }
                  aria-label="Delete hiring step"
                  className="cursor-pointer rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Hero Modal */}
      {heroModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-hero-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4 backdrop-blur-[1px]"
        >
          <div className="w-full max-w-2xl rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5edf6] pb-4">
              <h3
                id="edit-hero-modal-title"
                className="text-lg font-extrabold text-[#10243d]"
              >
                Edit Hero
              </h3>
              <button
                type="button"
                onClick={() => setHeroModalOpen(false)}
                aria-label="Close Edit Hero modal"
                className="cursor-pointer rounded-xl p-1.5 text-[#64758a] hover:bg-[#f2f6fb] hover:text-[#10243d]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Badge"
                  value={heroDraft.badge}
                  onChange={(v) => setHeroDraft((d) => ({ ...d, badge: v }))}
                />
                <Field
                  label="CTA Button Label"
                  value={heroDraft.ctaLabel}
                  onChange={(v) => setHeroDraft((d) => ({ ...d, ctaLabel: v }))}
                />
                <Field
                  label="Headline"
                  value={heroDraft.headline}
                  onChange={(v) => setHeroDraft((d) => ({ ...d, headline: v }))}
                />
                <Field
                  label="Highlight Text"
                  value={heroDraft.highlightText}
                  onChange={(v) =>
                    setHeroDraft((d) => ({ ...d, highlightText: v }))
                  }
                />
                <Field
                  label="Location Tag"
                  value={heroDraft.locationTag}
                  onChange={(v) =>
                    setHeroDraft((d) => ({ ...d, locationTag: v }))
                  }
                />
                <Field
                  label="Studio Snapshot Summary"
                  value={heroDraft.snapshotSummary}
                  onChange={(v) =>
                    setHeroDraft((d) => ({ ...d, snapshotSummary: v }))
                  }
                />
              </div>

              <label className="block">
                <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
                  Description
                </span>
                <textarea
                  rows={3}
                  value={heroDraft.description}
                  onChange={(e) =>
                    setHeroDraft((d) => ({ ...d, description: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-[#f9fbfe] px-3.5 py-2.5 text-sm text-[#10243d] outline-none focus:border-[#3569a6]"
                />
              </label>

              <Field
                label="Snapshot Footer Note"
                value={
                  heroDraft.snapshotNote ??
                  "Code reviews, pair debugging & direct team feedback"
                }
                onChange={(v) =>
                  setHeroDraft((d) => ({ ...d, snapshotNote: v }))
                }
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[#e5edf6] pt-4">
              <button
                type="button"
                onClick={() => setHeroModalOpen(false)}
                className="cursor-pointer rounded-xl border border-[#c6d8ec] bg-white px-4 py-2 text-sm font-semibold text-[#10243d] hover:bg-[#f2f6fb]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyHeroModal}
                className="cursor-pointer rounded-xl bg-[#10243d] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0d2038]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Culture Modal */}
      {cultureModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5edf6] pb-3">
              <h3 className="text-base font-extrabold text-[#10243d]">
                Edit Culture Pillar
              </h3>
              <button
                type="button"
                onClick={() => setCultureModal(null)}
                className="cursor-pointer rounded-xl p-1 text-[#64758a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <Field
                label="Title"
                value={cultureModal.draft.title}
                onChange={(v) =>
                  setCultureModal((m) =>
                    m ? { ...m, draft: { ...m.draft, title: v } } : null
                  )
                }
              />
              <Field
                label="Description"
                value={cultureModal.draft.description}
                onChange={(v) =>
                  setCultureModal((m) =>
                    m ? { ...m, draft: { ...m.draft, description: v } } : null
                  )
                }
              />
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-[#e5edf6] pt-4">
              <button
                type="button"
                onClick={() => setCultureModal(null)}
                className="cursor-pointer rounded-xl border border-[#c6d8ec] px-4 py-2 text-sm font-semibold text-[#10243d]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = cultureModal;
                  setContent((c) => ({
                    ...c,
                    culture: c.culture.map((item, i) =>
                      i === target.index ? target.draft : item
                    ),
                  }));
                  setCultureModal(null);
                  pushToast(
                    "info",
                    "Draft Updated",
                    "Culture pillar staged. Click Publish All to save."
                  );
                }}
                className="cursor-pointer rounded-xl bg-[#10243d] px-4 py-2 text-sm font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Role Modal */}
      {roleModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4"
        >
          <div className="w-full max-w-xl rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5edf6] pb-3">
              <h3 className="text-base font-extrabold text-[#10243d]">
                Edit Open Role
              </h3>
              <button
                type="button"
                onClick={() => setRoleModal(null)}
                className="cursor-pointer rounded-xl p-1 text-[#64758a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field
                label="Code"
                value={roleModal.draft.code}
                onChange={(v) =>
                  setRoleModal((m) =>
                    m ? { ...m, draft: { ...m.draft, code: v } } : null
                  )
                }
              />
              <Field
                label="Type"
                value={roleModal.draft.type}
                onChange={(v) =>
                  setRoleModal((m) =>
                    m ? { ...m, draft: { ...m.draft, type: v } } : null
                  )
                }
              />
              <Field
                label="Title"
                value={roleModal.draft.title}
                onChange={(v) =>
                  setRoleModal((m) =>
                    m ? { ...m, draft: { ...m.draft, title: v } } : null
                  )
                }
              />
              <Field
                label="Department"
                value={roleModal.draft.department}
                onChange={(v) =>
                  setRoleModal((m) =>
                    m ? { ...m, draft: { ...m.draft, department: v } } : null
                  )
                }
              />
              <Field
                label="Location"
                value={roleModal.draft.location}
                onChange={(v) =>
                  setRoleModal((m) =>
                    m ? { ...m, draft: { ...m.draft, location: v } } : null
                  )
                }
              />
              <Field
                label="Summary"
                value={roleModal.draft.summary}
                onChange={(v) =>
                  setRoleModal((m) =>
                    m ? { ...m, draft: { ...m.draft, summary: v } } : null
                  )
                }
              />
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-[#e5edf6] pt-4">
              <button
                type="button"
                onClick={() => setRoleModal(null)}
                className="cursor-pointer rounded-xl border border-[#c6d8ec] px-4 py-2 text-sm font-semibold text-[#10243d]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = roleModal;
                  setContent((c) => ({
                    ...c,
                    roles: c.roles.map((item, i) =>
                      i === target.index ? target.draft : item
                    ),
                  }));
                  setRoleModal(null);
                  pushToast(
                    "info",
                    "Draft Updated",
                    "Role staged. Click Publish All to save."
                  );
                }}
                className="cursor-pointer rounded-xl bg-[#10243d] px-4 py-2 text-sm font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Hiring Step Modal */}
      {hiringModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10243d]/45 p-4"
        >
          <div className="w-full max-w-lg rounded-3xl border border-[#dce6f2] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e5edf6] pb-3">
              <h3 className="text-base font-extrabold text-[#10243d]">
                Edit Hiring Step
              </h3>
              <button
                type="button"
                onClick={() => setHiringModal(null)}
                className="cursor-pointer rounded-xl p-1 text-[#64758a]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <Field
                label="Step Number"
                value={hiringModal.draft.step}
                onChange={(v) =>
                  setHiringModal((m) =>
                    m ? { ...m, draft: { ...m.draft, step: v } } : null
                  )
                }
              />
              <Field
                label="Stage Title"
                value={hiringModal.draft.title}
                onChange={(v) =>
                  setHiringModal((m) =>
                    m ? { ...m, draft: { ...m.draft, title: v } } : null
                  )
                }
              />
              <Field
                label="Description"
                value={hiringModal.draft.description}
                onChange={(v) =>
                  setHiringModal((m) =>
                    m ? { ...m, draft: { ...m.draft, description: v } } : null
                  )
                }
              />
            </div>
            <div className="mt-5 flex justify-end gap-2 border-t border-[#e5edf6] pt-4">
              <button
                type="button"
                onClick={() => setHiringModal(null)}
                className="cursor-pointer rounded-xl border border-[#c6d8ec] px-4 py-2 text-sm font-semibold text-[#10243d]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = hiringModal;
                  setContent((c) => ({
                    ...c,
                    hiring: c.hiring.map((item, i) =>
                      i === target.index ? target.draft : item
                    ),
                  }));
                  setHiringModal(null);
                  pushToast(
                    "info",
                    "Draft Updated",
                    "Hiring step staged. Click Publish All to save."
                  );
                }}
                className="cursor-pointer rounded-xl bg-[#10243d] px-4 py-2 text-sm font-semibold text-white"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toaster (Top-Right, Two-Line Card) */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed top-5 right-5 z-[60] flex w-full max-w-md flex-col gap-3"
        >
          {toasts.map((t) => {
            const toneClass =
              t.tone === "error"
                ? "border-rose-300 bg-rose-50/95 text-rose-950"
                : t.tone === "info"
                  ? "border-sky-300 bg-sky-50/95 text-sky-950"
                  : "border-emerald-400/70 bg-[#e9f7ec]/95 text-[#143322]";

            const iconClass =
              t.tone === "error"
                ? "bg-rose-600 text-white"
                : t.tone === "info"
                  ? "bg-sky-600 text-white"
                  : "bg-[#16a34a] text-white";

            return (
              <div
                key={t.id}
                role={t.tone === "error" ? "alert" : "status"}
                className={`flex items-start justify-between gap-3.5 rounded-2xl border px-4 py-3.5 shadow-[0_12px_28px_rgba(16,36,61,0.12)] backdrop-blur-sm ${toneClass}`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${iconClass}`}
                  >
                    {t.tone === "error" ? (
                      <X className="h-4 w-4 stroke-[2.5]" />
                    ) : (
                      <Check className="h-4 w-4 stroke-[2.75]" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold leading-snug">
                      {t.title}
                    </div>
                    <div className="mt-0.5 text-xs leading-snug opacity-80">
                      {t.message}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  aria-label="Dismiss notification"
                  className="cursor-pointer rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </form>
  );
}

function InlineField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <label className="block rounded-2xl border border-[#e5edf6] bg-[#f9fbfe] px-3.5 py-2.5">
      <span className="text-[10px] font-bold tracking-wider text-[#64758a] uppercase">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-[#c6d8ec] bg-white px-3 py-1.5 text-sm font-medium text-[#10243d] outline-none focus:border-[#3569a6]"
      />
    </label>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-[11px] font-bold tracking-wider text-[#64758a] uppercase">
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