"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Code2,
  Layers,
  MapPin,
  Palette,
  Pencil,
  RotateCcw,
  Save,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import type { CareersStudioContent } from "../../careers/careers.types";

type HeroContent = CareersStudioContent["hero"] & {
  stats?: Array<{ value: string; label: string }>;
  snapshotNote?: string;
};

type RolesContent = CareersStudioContent["roles"];

interface HeroSectionProps {
  content: HeroContent;
  savedContent: HeroContent;
  roles: RolesContent;
  hasUnsavedChanges: boolean;
  onChange: (nextHero: HeroContent) => void;
  onReset: () => void | Promise<void>;
  onPublish: () => void | Promise<void>;
}

const DEFAULT_STATS = [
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

export function HeroSection({
  content,
  savedContent,
  roles,
  hasUnsavedChanges,
  onChange,
  onReset,
  onPublish,
}: HeroSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [busy, setBusy] = useState<"reset" | "publish" | null>(null);

  const updateField = <K extends keyof HeroContent>(
    key: K,
    value: HeroContent[K]
  ) => {
    onChange({ ...content, [key]: value });
  };

  const handleResetClick = async () => {
    setBusy("reset");
    try {
      await onReset();
      setIsEditing(false);
    } finally {
      setBusy(null);
    }
  };

  const handlePublishClick = async () => {
    setBusy("publish");
    try {
      await onPublish();
      setIsEditing(false);
    } finally {
      setBusy(null);
    }
  };

  const stats =
    Array.isArray(content.stats) && content.stats.length > 0
      ? content.stats.slice(0, 3)
      : DEFAULT_STATS;

  const snapshotRoles =
    Array.isArray(roles) && roles.length > 0
      ? roles.slice(0, 3).map((role, idx) => {
          const roleRecord = role as unknown as Record<string, unknown>;
          const code =
            typeof roleRecord.code === "string" && roleRecord.code
              ? roleRecord.code
              : `SB-0${idx + 1}`;
          const title =
            typeof roleRecord.title === "string" && roleRecord.title
              ? roleRecord.title
              : FALLBACK_SNAPSHOT_ROLES[idx]?.title || "Open Role";
          const dept =
            typeof roleRecord.department === "string"
              ? roleRecord.department
              : "";
          const type =
            typeof roleRecord.type === "string" ? roleRecord.type : "";
          const location =
            typeof roleRecord.location === "string" && roleRecord.location
              ? roleRecord.location
              : content.locationTag || "Butwal / Hybrid";

          return {
            code,
            title,
            meta: [dept, type].filter(Boolean).join(" · ") || "Engineering · Full-Time",
            location,
            icon:
              idx === 0
                ? ("code" as const)
                : idx === 1
                  ? ("layers" as const)
                  : ("design" as const),
          };
        })
      : FALLBACK_SNAPSHOT_ROLES;

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c8dcf0] bg-white px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-bold text-[#0b2239]">Hero Section</h3>
          {hasUnsavedChanges && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200">
              Unsaved edits
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c8dcf0] bg-[#f4f8fd] px-3.5 py-1.5 text-xs font-semibold text-[#0b2239] transition hover:bg-[#e6f0fa]"
          >
            {isEditing ? (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Close Form</span>
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>Edit Hero</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleResetClick()}
            disabled={busy !== null}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#c8dcf0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0b2239] transition hover:bg-[#eef4fc] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#3569a6]" />
            <span>{busy === "reset" ? "Resetting..." : "Reset"}</span>
          </button>

          <button
            type="button"
            onClick={() => void handlePublishClick()}
            disabled={busy !== null}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0b2239] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#163659] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{busy === "publish" ? "Publishing..." : "Publish"}</span>
          </button>
        </div>
      </div>

      {/* Edit Form */}
      {isEditing && (
        <div className="rounded-3xl border border-[#c8dcf0] bg-white p-6 shadow-[0_10px_28px_rgba(16,36,61,0.05)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h4 className="text-base font-bold text-[#0b2239]">
                Edit Hero Content
              </h4>
              <p className="text-xs text-[#64758a]">
                Changes update the Hero preview below immediately. Click Publish
                to save to MongoDB.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChange(savedContent)}
              disabled={!hasUnsavedChanges || busy !== null}
              className="cursor-pointer rounded-xl border border-[#c8dcf0] px-3 py-1.5 text-xs font-semibold text-[#4c617a] hover:bg-[#f2f6fb] disabled:opacity-50"
            >
              Discard Draft
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <label className="block">
              <span className="text-[11px] font-bold tracking-wider text-[#4c617a] uppercase">
                Badge
              </span>
              <input
                type="text"
                value={content.badge ?? ""}
                onChange={(e) => updateField("badge", e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#c8dcf0] px-3.5 py-2.5 text-sm text-[#0b2239] outline-none focus:border-[#3569a6]"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-bold tracking-wider text-[#4c617a] uppercase">
                Headline
              </span>
              <input
                type="text"
                value={content.headline ?? ""}
                onChange={(e) => updateField("headline", e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#c8dcf0] px-3.5 py-2.5 text-sm text-[#0b2239] outline-none focus:border-[#3569a6]"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-bold tracking-wider text-[#4c617a] uppercase">
                Highlight Text
              </span>
              <input
                type="text"
                value={content.highlightText ?? ""}
                onChange={(e) => updateField("highlightText", e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#c8dcf0] px-3.5 py-2.5 text-sm text-[#0b2239] outline-none focus:border-[#3569a6]"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-bold tracking-wider text-[#4c617a] uppercase">
                CTA Button Label
              </span>
              <input
                type="text"
                value={content.ctaLabel ?? ""}
                onChange={(e) => updateField("ctaLabel", e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#c8dcf0] px-3.5 py-2.5 text-sm text-[#0b2239] outline-none focus:border-[#3569a6]"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-bold tracking-wider text-[#4c617a] uppercase">
                Location Tag
              </span>
              <input
                type="text"
                value={content.locationTag ?? ""}
                onChange={(e) => updateField("locationTag", e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#c8dcf0] px-3.5 py-2.5 text-sm text-[#0b2239] outline-none focus:border-[#3569a6]"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-bold tracking-wider text-[#4c617a] uppercase">
                Studio Snapshot Summary
              </span>
              <input
                type="text"
                value={content.snapshotSummary ?? ""}
                onChange={(e) => updateField("snapshotSummary", e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#c8dcf0] px-3.5 py-2.5 text-sm text-[#0b2239] outline-none focus:border-[#3569a6]"
              />
            </label>

            <label className="block md:col-span-2 lg:col-span-3">
              <span className="text-[11px] font-bold tracking-wider text-[#4c617a] uppercase">
                Description
              </span>
              <textarea
                rows={2}
                value={content.description ?? ""}
                onChange={(e) => updateField("description", e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#c8dcf0] px-3.5 py-2.5 text-sm text-[#0b2239] outline-none focus:border-[#3569a6]"
              />
            </label>

            <label className="block md:col-span-2 lg:col-span-3">
              <span className="text-[11px] font-bold tracking-wider text-[#4c617a] uppercase">
                Snapshot Footer Note
              </span>
              <input
                type="text"
                value={
                  content.snapshotNote ??
                  "Code reviews, pair debugging & direct team feedback"
                }
                onChange={(e) => updateField("snapshotNote", e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#c8dcf0] px-3.5 py-2.5 text-sm text-[#0b2239] outline-none focus:border-[#3569a6]"
              />
            </label>
          </div>
        </div>
      )}

      {/* Hero Preview Canvas */}
      <div className="rounded-3xl border border-[#c8dcf0] bg-gradient-to-br from-[#f6f9fd] via-white to-[#eef5fc] p-6 shadow-[0_10px_28px_rgba(16,36,61,0.05)] lg:p-10">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-7">
            {content.badge && (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d6e4f2] bg-white px-4 py-1.5 text-[11px] font-semibold tracking-wider text-[#4c617a] uppercase shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-[#3569a6]" />
                <span>{content.badge}</span>
              </div>
            )}

            <h2 className="font-serif text-4xl leading-[1.08] font-bold tracking-tight text-[#0b2239] sm:text-5xl">
              {content.headline}{" "}
              {content.highlightText && (
                <span className="block text-[#295c96] underline decoration-[#9dc0e6] decoration-2 underline-offset-8">
                  {content.highlightText}
                </span>
              )}
            </h2>

            {content.description && (
              <p className="max-w-xl text-base leading-relaxed text-[#64758a]">
                {content.description}
              </p>
            )}

            <div>
              <span className="inline-flex items-center gap-2 rounded-xl bg-[#0b2239] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_22px_rgba(11,34,57,0.18)]">
                <span>{content.ctaLabel || "View Open Roles"}</span>
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
              {stats.map((stat, idx) => (
                <div
                  key={`${stat.label}-${idx}`}
                  className="rounded-2xl border border-[#dce8f4] bg-white/90 px-4 py-3.5"
                >
                  <div className="font-serif text-lg font-bold text-[#0b2239]">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-xs text-[#64758a]">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Studio Snapshot */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#dce8f4] bg-white p-5 shadow-[0_16px_40px_rgba(16,36,61,0.06)]">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#d6e4f2] bg-[#f4f8fd] text-[#3569a6]">
                    <Sparkles className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold tracking-widest text-[#64758a] uppercase">
                      Studio Snapshot
                    </div>
                    <div className="text-xs font-semibold text-[#0b2239]">
                      {content.snapshotSummary ||
                        "Craft · Clarity · Mentorship"}
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 rounded-full border border-[#dce8f4] bg-[#f8fbfe] px-2.5 py-1 text-[11px] font-medium text-[#4c617a]">
                  <MapPin className="h-3 w-3 text-[#3569a6]" />
                  <span>{content.locationTag || "Butwal"}</span>
                </span>
              </div>

              <div className="space-y-2.5">
                {snapshotRoles.map((role) => (
                  <div
                    key={role.code}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#e6eff8] bg-[#fbfdff] px-3.5 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dce8f4] bg-[#f4f8fd] text-[#3569a6]">
                        {role.icon === "code" ? (
                          <Code2 className="h-4 w-4" />
                        ) : role.icon === "layers" ? (
                          <Layers className="h-4 w-4" />
                        ) : (
                          <Palette className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="inline-block rounded bg-[#0b2239] px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                          {role.code}
                        </span>
                        <div className="truncate text-xs font-bold text-[#0b2239]">
                          {role.title}
                        </div>
                        <div className="truncate text-[11px] text-[#64758a]">
                          {role.meta}
                        </div>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full border border-[#dce8f4] bg-white px-2.5 py-1 text-[10px] font-medium text-[#4c617a]">
                      {role.location}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl border border-[#e6eff8] bg-[#f7fafe] px-3.5 py-2.5 text-[11px] text-[#4c617a]">
                <div className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 shrink-0 text-[#3569a6]" />
                  <span>
                    {content.snapshotNote ??
                      "Code reviews, pair debugging & direct team feedback"}
                  </span>
                </div>
                <Code2 className="h-3.5 w-3.5 shrink-0 text-[#64758a]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}