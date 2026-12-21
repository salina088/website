"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, Save, RotateCcw, Sparkles } from "lucide-react";
import { useAdmin } from "../../../../components/admin/context";
import {
  normalizeServicesPagePayload,
  type ServicesPageCmsPayload,
} from "../../../../lib/services-cms";
import {
  servicesData,
  methodologySteps,
  pillarsData,
} from "../../../../data/servicesData";

type TabKey = "header" | "services" | "methodology" | "pillars";

type ExtendedServicesCms = ServicesPageCmsPayload & {
  cta: ServicesPageCmsPayload["cta"] & {
    eyebrow?: string;
    description?: string;
    buttonHref?: string;
  };
};

function buildDraft(raw?: unknown): ExtendedServicesCms {
  const base = normalizeServicesPagePayload(
    raw as Partial<ServicesPageCmsPayload> | undefined,
    {
      services: servicesData,
      methodologySteps,
      pillars: pillarsData,
    }
  );
  const rawObj = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const rawCta = (rawObj.cta && typeof rawObj.cta === "object"
    ? rawObj.cta
    : {}) as Record<string, unknown>;

  return {
    ...base,
    cta: {
      ...base.cta,
      eyebrow:
        typeof rawCta.eyebrow === "string"
          ? rawCta.eyebrow
          : "Build With Intent",
      description:
        typeof rawCta.description === "string"
          ? rawCta.description
          : "Tell us what you're building and we'll map out the right architecture, design, and roadmap to get it moving.",
      buttonHref:
        typeof rawCta.buttonHref === "string"
          ? rawCta.buttonHref
          : typeof rawCta.href === "string"
          ? rawCta.href
          : "/start-project",
    },
  };
}

export default function AdminServicesCmsPage() {
  const { publishContent, saving, setServicesPage } = useAdmin();
  const [activeTab, setActiveTab] = useState<TabKey>("header");
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<ExtendedServicesCms>(() =>
    buildDraft(undefined)
  );

  useEffect(() => {
    let active = true;
    fetch("/api/admin/content?key=services-page", {
      credentials: "include",
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active) return;
        const normalized = buildDraft(json?.data?.payload);
        setDraft(normalized);
        setServicesPage?.(normalized);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [setServicesPage]);

  function resetDefaults() {
    const defaults = buildDraft(undefined);
    setDraft(defaults);
    setServicesPage?.(defaults);
  }

  async function handlePublish() {
    const ok = await publishContent("services-page", draft);
    if (ok) {
      setServicesPage?.(draft);
    }
  }

  const labelCls =
    "mb-1.5 block font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.2em] text-[#2B638E]";
  const inputCls =
    "w-full rounded-2xl border border-[#639CC5]/30 bg-[#F8FBFE] px-4 py-3 text-[15px] font-medium text-[#03203D] placeholder:text-[#03203D]/40 transition focus:border-[#2B638E] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#639CC5]/15";

  if (loading) {
    return (
      <div className="rounded-[28px] border border-[#639CC5]/25 bg-white/90 p-10 text-base font-medium text-[#03203D]/70 shadow-sm">
        Loading Services CMS...
      </div>
    );
  }

  return (
    <div className="sb-cms-shell space-y-8">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&display=swap"
      />
      <style>{`
        .sb-cms-shell {
          font-family: 'Manrope', sans-serif;
          color: #03203D;
        }
        .sb-cms-serif {
          font-family: 'Cormorant Garamond', serif;
        }
      `}</style>

      {/* Editorial Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] border border-[#639CC5]/25 bg-gradient-to-br from-white via-[#F7FBFF] to-[#EAF3FC] p-7 shadow-[0_18px_45px_-28px_rgba(3,32,61,0.35)]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#639CC5]/30 bg-white/80 px-3.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-bold uppercase tracking-[0.22em] text-[#2B638E]">
            <Sparkles className="h-3.5 w-3.5 text-[#4778AE]" />
            CMS Key: services-page
          </div>
          <h1 className="text-3xl font-extrabold tracking-[-0.04em] text-[#03203D] sm:text-[2.15rem]">
            Services Page{" "}
            <span className="sb-cms-serif italic font-bold text-[#2B638E]">
              Studio
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#639CC5]/35 bg-white px-5 py-3.5 text-sm font-bold text-[#03203D] transition hover:-translate-y-0.5 hover:bg-[#EEF5FC]"
          >
            <RotateCcw className="h-4 w-4 text-[#2B638E]" />
            Reset Defaults
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] px-7 py-3.5 text-sm font-extrabold tracking-[0.02em] text-white shadow-[0_14px_30px_-12px_rgba(3,32,61,0.55)] transition hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Publishing..." : "Publish Services"}
          </button>
        </div>
      </div>

      {/* Larger, Airier Section Tabs */}
      <div className="flex flex-wrap gap-3 rounded-[24px] border border-[#639CC5]/20 bg-white/80 p-2.5">
        {(
          [
            ["header", "Header"],
            ["services", `Services (${draft.services.length})`],
            ["methodology", `Methodology (${draft.methodologySteps.length})`],
            ["pillars", `Pillars & CTA (${draft.pillars.length})`],
          ] as [TabKey, string][]
        ).map(([key, label]) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`cursor-pointer rounded-2xl px-5 py-3 text-sm font-bold tracking-[-0.01em] transition ${
                isActive
                  ? "bg-[#03203D] text-white shadow-[0_10px_22px_-12px_rgba(3,32,61,0.7)]"
                  : "text-[#03203D]/75 hover:bg-[#EAF3FC] hover:text-[#03203D]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Header Tab */}
      {activeTab === "header" && (
        <div className="rounded-[28px] border border-[#639CC5]/25 bg-white p-8 shadow-sm">
          <div className="max-w-3xl space-y-6">
            <div>
              <h2 className="text-xl font-extrabold tracking-[-0.03em] text-[#03203D]">
                Deliver Section Header
              </h2>
              <p className="mt-1 text-sm text-[#03203D]/60">
                Controls the opening eyebrow, editorial serif accent, and lead
                copy on /services.
              </p>
            </div>

            <div>
              <label className={labelCls}>Eyebrow</label>
              <input
                value={draft.deliverHeader.eyebrow}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    deliverHeader: { ...d.deliverHeader, eyebrow: e.target.value },
                  }))
                }
                placeholder="What We Do Is"
                className={inputCls}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Heading Top</label>
                <input
                  value={draft.deliverHeader.headingTop}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      deliverHeader: {
                        ...d.deliverHeader,
                        headingTop: e.target.value,
                      },
                    }))
                  }
                  placeholder="What We"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Heading Accent (Serif Italic)</label>
                <input
                  value={draft.deliverHeader.headingAccent}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      deliverHeader: {
                        ...d.deliverHeader,
                        headingAccent: e.target.value,
                      },
                    }))
                  }
                  placeholder="Deliver."
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Subtitle</label>
              <textarea
                rows={4}
                value={draft.deliverHeader.subtitle}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    deliverHeader: { ...d.deliverHeader, subtitle: e.target.value },
                  }))
                }
                placeholder="Subtitle"
                className={inputCls}
              />
            </div>
          </div>
        </div>
      )}

      {/* Services Tab */}
      {activeTab === "services" && (
        <div className="space-y-5">
          {draft.services.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="space-y-5 rounded-[28px] border border-[#639CC5]/25 bg-white p-7 shadow-sm transition hover:border-[#639CC5]/50"
            >
              <div className="flex items-center justify-between border-b border-[#639CC5]/15 pb-4">
                <div className="flex items-center gap-3">
                  <span className="sb-cms-serif text-3xl italic font-bold text-[#2B638E]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-xs font-bold uppercase tracking-[0.18em] text-[#03203D]/70">
                    {item.title || "Service Entry"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      services: d.services.filter((_, i) => i !== idx),
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-red-50/60 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <label className={labelCls}>Slug ID</label>
                  <input
                    value={item.id}
                    onChange={(e) =>
                      setDraft((d) => {
                        const next = [...d.services];
                        next[idx] = { ...next[idx], id: e.target.value };
                        return { ...d, services: next };
                      })
                    }
                    placeholder="data-analytics"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Service Title</label>
                  <input
                    value={item.title}
                    onChange={(e) =>
                      setDraft((d) => {
                        const next = [...d.services];
                        next[idx] = { ...next[idx], title: e.target.value };
                        return { ...d, services: next };
                      })
                    }
                    placeholder="Service Title"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Image URL</label>
                  <input
                    value={item.image}
                    onChange={(e) =>
                      setDraft((d) => {
                        const next = [...d.services];
                        next[idx] = { ...next[idx], image: e.target.value };
                        return { ...d, services: next };
                      })
                    }
                    placeholder="/images/..."
                    className={inputCls}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  rows={3}
                  value={item.description}
                  onChange={(e) =>
                    setDraft((d) => {
                      const next = [...d.services];
                      next[idx] = { ...next[idx], description: e.target.value };
                      return { ...d, services: next };
                    })
                  }
                  placeholder="Description"
                  className={inputCls}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                services: [
                  ...d.services,
                  {
                    id: `service-${d.services.length + 1}`,
                    title: "New Service",
                    description: "",
                    image: "/images/synthbit-logo.jpg",
                  },
                ],
              }))
            }
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-dashed border-[#2B638E]/50 bg-white px-6 py-4 text-sm font-extrabold text-[#03203D] transition hover:border-[#03203D] hover:bg-[#EAF3FC]"
          >
            <Plus className="h-5 w-5" /> Add Service Item
          </button>
        </div>
      )}

      {/* Methodology Tab */}
      {activeTab === "methodology" && (
        <div className="space-y-5">
          {draft.methodologySteps.map((step, idx) => (
            <div
              key={`${step.step}-${idx}`}
              className="space-y-5 rounded-[28px] border border-[#639CC5]/25 bg-white p-7 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-[#639CC5]/15 pb-4">
                <span className="sb-cms-serif text-3xl italic font-bold text-[#2B638E]">
                  Phase 0{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      methodologySteps: d.methodologySteps.filter(
                        (_, i) => i !== idx
                      ),
                    }))
                  }
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-red-200 bg-red-50/60 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" /> Remove
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelCls}>Phase Name</label>
                  <input
                    value={step.phase}
                    onChange={(e) =>
                      setDraft((d) => {
                        const next = [...d.methodologySteps];
                        next[idx] = { ...next[idx], phase: e.target.value };
                        return { ...d, methodologySteps: next };
                      })
                    }
                    placeholder="Phase Name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Deliverable Label</label>
                  <input
                    value={step.deliverable}
                    onChange={(e) =>
                      setDraft((d) => {
                        const next = [...d.methodologySteps];
                        next[idx] = {
                          ...next[idx],
                          deliverable: e.target.value,
                        };
                        return { ...d, methodologySteps: next };
                      })
                    }
                    placeholder="Deliverable Label"
                    className={inputCls}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Summary</label>
                <textarea
                  rows={3}
                  value={step.summary}
                  onChange={(e) =>
                    setDraft((d) => {
                      const next = [...d.methodologySteps];
                      next[idx] = { ...next[idx], summary: e.target.value };
                      return { ...d, methodologySteps: next };
                    })
                  }
                  placeholder="Summary"
                  className={inputCls}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                methodologySteps: [
                  ...d.methodologySteps,
                  {
                    step: String(d.methodologySteps.length + 1).padStart(2, "0"),
                    phase: "New Phase",
                    deliverable: "Deliverable",
                    summary: "",
                  },
                ],
              }))
            }
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-dashed border-[#2B638E]/50 bg-white px-6 py-4 text-sm font-extrabold text-[#03203D] transition hover:border-[#03203D] hover:bg-[#EAF3FC]"
          >
            <Plus className="h-5 w-5" /> Add Methodology Step
          </button>
        </div>
      )}

      {/* Pillars & CTA Tab */}
      {activeTab === "pillars" && (
        <div className="space-y-8">
          <div className="grid gap-5 lg:grid-cols-3">
            {draft.pillars.map((pillar, idx) => (
              <div
                key={`${pillar.code}-${idx}`}
                className="space-y-4 rounded-[28px] border border-[#639CC5]/25 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-[#639CC5]/15 pb-3">
                  <span className="sb-cms-serif text-2xl italic font-bold text-[#2B638E]">
                    Pillar {pillar.code}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((d) => ({
                        ...d,
                        pillars: d.pillars.filter((_, i) => i !== idx),
                      }))
                    }
                    className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
                <div>
                  <label className={labelCls}>Tag</label>
                  <input
                    value={pillar.tag}
                    onChange={(e) =>
                      setDraft((d) => {
                        const next = [...d.pillars];
                        next[idx] = { ...next[idx], tag: e.target.value };
                        return { ...d, pillars: next };
                      })
                    }
                    placeholder="Tag"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Title</label>
                  <input
                    value={pillar.title}
                    onChange={(e) =>
                      setDraft((d) => {
                        const next = [...d.pillars];
                        next[idx] = { ...next[idx], title: e.target.value };
                        return { ...d, pillars: next };
                      })
                    }
                    placeholder="Title"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Detail</label>
                  <textarea
                    rows={4}
                    value={pillar.detail}
                    onChange={(e) =>
                      setDraft((d) => {
                        const next = [...d.pillars];
                        next[idx] = { ...next[idx], detail: e.target.value };
                        return { ...d, pillars: next };
                      })
                    }
                    placeholder="Detail"
                    className={inputCls}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-5 rounded-[28px] border border-[#639CC5]/25 bg-gradient-to-br from-white via-[#F6FAFF] to-[#E6F0FA] p-8 shadow-sm">
            <div>
              <h2 className="text-xl font-extrabold tracking-[-0.03em] text-[#03203D]">
                Closing Quote &amp; CTA Section
              </h2>
              <p className="mt-1 text-sm text-[#03203D]/60">
                Matches the &ldquo;Got an Idea Worth Scaling?&rdquo; band at the
                bottom of /services.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelCls}>Closing Quote</label>
                <input
                  value={draft.closingQuote}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, closingQuote: e.target.value }))
                  }
                  placeholder="Closing Quote"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>CTA Eyebrow</label>
                <input
                  value={draft.cta.eyebrow ?? ""}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      cta: { ...d.cta, eyebrow: e.target.value },
                    }))
                  }
                  placeholder="Build With Intent"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>CTA Heading Top</label>
                <input
                  value={draft.cta.headingTop}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      cta: { ...d.cta, headingTop: e.target.value },
                    }))
                  }
                  placeholder="Got an Idea Worth"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>CTA Heading Accent</label>
                <input
                  value={draft.cta.headingAccent}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      cta: { ...d.cta, headingAccent: e.target.value },
                    }))
                  }
                  placeholder="Scaling?"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>CTA Button Label</label>
                <input
                  value={draft.cta.buttonLabel}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      cta: { ...d.cta, buttonLabel: e.target.value },
                    }))
                  }
                  placeholder="Start Your Project"
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>CTA Button Link</label>
                <input
                  value={draft.cta.buttonHref ?? "/start-project"}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      cta: { ...d.cta, buttonHref: e.target.value },
                    }))
                  }
                  placeholder="/start-project"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>CTA Description</label>
              <textarea
                rows={3}
                value={draft.cta.description ?? ""}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    cta: { ...d.cta, description: e.target.value },
                  }))
                }
                placeholder="CTA Description"
                className={inputCls}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}