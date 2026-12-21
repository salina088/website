"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Briefcase,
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
import {
  DEFAULT_CAREERS_CONTENT,
  type CareersPageContentPayload,
} from "../../../lib/careerscontent";

type StudioSection = "hero" | "culture" | "roles" | "hiring";

export function CareersPageStudioTab() {
  const [section, setSection] = useState<StudioSection>("hero");
  const [content, setContent] = useState<CareersPageContentPayload>(
    DEFAULT_CAREERS_CONTENT
  );
  const [savedSnapshot, setSavedSnapshot] = useState<CareersPageContentPayload>(
    DEFAULT_CAREERS_CONTENT
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
      setError("Network error while loading Careers CMS content.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handlePublishAll = async () => {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/careers/content", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.success === false) {
        setError(data?.message || `Publish failed (${res.status}).`);
        return;
      }
      const next = data.content ?? content;
      setContent(next);
      setSavedSnapshot(next);
      setNotice("Published to MongoDB (CAREERS-PAGE).");
    } catch {
      setError("Network error while publishing Careers CMS content.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setContent(savedSnapshot);
    setNotice("Reverted unsaved edits to last published version.");
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handlePublishAll();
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
            Live multi-section editor for Hero, Life &amp; Culture, Open Roles, and Hiring Process.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#c6d8ec] bg-white px-3.5 py-2 text-xs font-semibold text-[#10243d] hover:bg-[#eef4fc]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={loadContent}
            disabled={loading}
            aria-label="Reload CMS content"
            className="inline-flex items-center rounded-xl border border-[#c6d8ec] bg-white p-2 text-[#10243d] hover:bg-[#eef4fc]"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0d2038] disabled:opacity-60"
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
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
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

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {section === "hero" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3 rounded-3xl border border-[#83a9d7]/45 bg-white p-5">
            <h3 className="text-base font-bold text-[#10243d]">Hero Content</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="Badge"
                value={content.hero.badge}
                onChange={(v) =>
                  setContent((c) => ({ ...c, hero: { ...c.hero, badge: v } }))
                }
              />
              <Field
                label="CTA Button Label"
                value={content.hero.ctaLabel}
                onChange={(v) =>
                  setContent((c) => ({ ...c, hero: { ...c.hero, ctaLabel: v } }))
                }
              />
              <Field
                label="Headline"
                value={content.hero.headline}
                onChange={(v) =>
                  setContent((c) => ({ ...c, hero: { ...c.hero, headline: v } }))
                }
              />
              <Field
                label="Highlight Text"
                value={content.hero.highlightText}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    hero: { ...c.hero, highlightText: v },
                  }))
                }
              />
              <Field
                label="Location Tag"
                value={content.hero.locationTag}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    hero: { ...c.hero, locationTag: v },
                  }))
                }
              />
              <Field
                label="Studio Snapshot Summary"
                value={content.hero.snapshotSummary}
                onChange={(v) =>
                  setContent((c) => ({
                    ...c,
                    hero: { ...c.hero, snapshotSummary: v },
                  }))
                }
              />
            </div>
            <Field
              label="Description"
              value={content.hero.description}
              onChange={(v) =>
                setContent((c) => ({ ...c, hero: { ...c.hero, description: v } }))
              }
            />
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#83a9d7]/45 bg-white p-6">
            <div>
              <span className="inline-block rounded-full border border-[#c6d8ec] bg-[#f7fafe] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#3569a6] uppercase">
                {content.hero.badge}
              </span>
              <h3 className="mt-4 text-2xl font-extrabold text-[#10243d]">
                {content.hero.headline}{" "}
                <span className="font-[Georgia,serif] font-normal italic text-[#3569a6]">
                  {content.hero.highlightText}
                </span>
              </h3>
              <p className="mt-3 text-sm text-[#64758a]">
                {content.hero.description}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="rounded-xl bg-[#10243d] px-4 py-2 text-xs font-semibold text-white">
                {content.hero.ctaLabel}
              </span>
              <span className="rounded-xl border border-[#dce6f2] px-3 py-2 text-xs text-[#4c617a]">
                {content.hero.locationTag}
              </span>
            </div>
          </div>
        </div>
      )}

      {section === "culture" && (
        <div className="space-y-3 rounded-3xl border border-[#83a9d7]/45 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#10243d]">Life &amp; Culture</h3>
            <button
              type="button"
              onClick={() =>
                setContent((c) => ({
                  ...c,
                  culture: [
                    ...c.culture,
                    { id: `cul-${Date.now()}`, title: "", description: "" },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#c6d8ec] px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>
          {content.culture.map((item, idx) => (
            <div key={item.id || idx} className="grid gap-3 rounded-2xl border border-[#e5edf6] p-3 sm:grid-cols-[1fr_2fr_auto]">
              <input
                value={item.title}
                placeholder="Culture pillar title"
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    culture: c.culture.map((r, i) =>
                      i === idx ? { ...r, title: e.target.value } : r
                    ),
                  }))
                }
                className="rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
              />
              <input
                value={item.description}
                placeholder="Description"
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    culture: c.culture.map((r, i) =>
                      i === idx ? { ...r, description: e.target.value } : r
                    ),
                  }))
                }
                className="rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setContent((c) => ({
                    ...c,
                    culture: c.culture.filter((_, i) => i !== idx),
                  }))
                }
                className="rounded-xl border border-rose-200 p-2 text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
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
              onClick={() =>
                setContent((c) => ({
                  ...c,
                  roles: [
                    ...c.roles,
                    {
                      id: `role-${Date.now()}`,
                      code: "SB-05",
                      title: "",
                      department: "Engineering",
                      location: "Butwal",
                      type: "Full-Time",
                      summary: "",
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#c6d8ec] px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Role
            </button>
          </div>
          {content.roles.map((role, idx) => (
            <div key={role.id || idx} className="grid gap-3 rounded-2xl border border-[#e5edf6] p-3 sm:grid-cols-4">
              <input
                value={role.code}
                placeholder="Code (e.g. SB-04)"
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    roles: c.roles.map((r, i) =>
                      i === idx ? { ...r, code: e.target.value } : r
                    ),
                  }))
                }
                className="rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
              />
              <input
                value={role.title}
                placeholder="Role title"
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    roles: c.roles.map((r, i) =>
                      i === idx ? { ...r, title: e.target.value } : r
                    ),
                  }))
                }
                className="rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
              />
              <input
                value={role.type}
                placeholder="Internship / Full-Time"
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    roles: c.roles.map((r, i) =>
                      i === idx ? { ...r, type: e.target.value } : r
                    ),
                  }))
                }
                className="rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  value={role.summary}
                  placeholder="Short summary"
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      roles: c.roles.map((r, i) =>
                        i === idx ? { ...r, summary: e.target.value } : r
                      ),
                    }))
                  }
                  className="w-full rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    setContent((c) => ({
                      ...c,
                      roles: c.roles.filter((_, i) => i !== idx),
                    }))
                  }
                  className="rounded-xl border border-rose-200 p-2 text-rose-600"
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
            <h3 className="text-base font-bold text-[#10243d]">Hiring Process</h3>
            <button
              type="button"
              onClick={() =>
                setContent((c) => ({
                  ...c,
                  hiring: [
                    ...c.hiring,
                    {
                      id: `step-${Date.now()}`,
                      step: `0${c.hiring.length + 1}`,
                      title: "",
                      description: "",
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#c6d8ec] px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" /> Add Step
            </button>
          </div>
          {content.hiring.map((step, idx) => (
            <div key={step.id || idx} className="grid gap-3 rounded-2xl border border-[#e5edf6] p-3 sm:grid-cols-[90px_1fr_2fr_auto]">
              <input
                value={step.step}
                placeholder="01"
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    hiring: c.hiring.map((r, i) =>
                      i === idx ? { ...r, step: e.target.value } : r
                    ),
                  }))
                }
                className="rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
              />
              <input
                value={step.title}
                placeholder="Stage title"
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    hiring: c.hiring.map((r, i) =>
                      i === idx ? { ...r, title: e.target.value } : r
                    ),
                  }))
                }
                className="rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
              />
              <input
                value={step.description}
                placeholder="Stage description"
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    hiring: c.hiring.map((r, i) =>
                      i === idx ? { ...r, description: e.target.value } : r
                    ),
                  }))
                }
                className="rounded-xl border border-[#c6d8ec] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() =>
                  setContent((c) => ({
                    ...c,
                    hiring: c.hiring.filter((_, i) => i !== idx),
                  }))
                }
                className="rounded-xl border border-rose-200 p-2 text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </form>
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