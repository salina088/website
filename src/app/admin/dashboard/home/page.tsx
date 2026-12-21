"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  Plus,
  RotateCcw,
  Trash2,
  UploadCloud,
  Sparkles,
  Layers,
  Users,
  MessageSquareQuote,
  Building2,
  LayoutTemplate,
} from "lucide-react";
import {
  DEFAULT_HERO,
  type HomePageCmsPayload,
  useAdmin,
} from "../../../../components/admin/context";
import {
  DEFAULT_PARTNERS_DATA,
  type PartnersCmsData,
} from "../../../../components/home/Patnerships";
import {
  DEFAULT_EXPERTISE_DATA,
  type ExpertiseCmsData,
} from "../../../../components/home/Expertise";
import {
  DEFAULT_ABOUT_SYNTHBIT_DATA,
  type AboutSynthBitCmsData,
} from "../../../../components/home/AboutSynthBit";
import {
  DEFAULT_TESTIMONIALS_DATA,
  type TestimonialsCmsData,
} from "../../../../components/home/Testimonials";
import {
  DEFAULT_FOOTER_DATA,
  type FooterCmsData,
} from "../../../../components/home/Footer";

type SectionTab =
  | "hero"
  | "partners"
  | "expertise"
  | "about"
  | "testimonials"
  | "footer";

const TABS: { id: SectionTab; label: string; icon: React.ElementType }[] = [
  { id: "hero", label: "Hero", icon: Sparkles },
  { id: "partners", label: "Partners", icon: Users },
  { id: "expertise", label: "Expertise", icon: Layers },
  { id: "about", label: "About", icon: Building2 },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "footer", label: "Footer", icon: LayoutTemplate },
];

type HeroDraft = HomePageCmsPayload["hero"] & {
  highlightText?: string;
  gradientHighlight?: string;
  primaryCta?: string;
  primaryCtaLabel?: string;
  secondaryCta?: string;
  secondaryCtaLabel?: string;
  showDivider?: boolean;
};

function normalizeHero(raw?: Partial<HeroDraft> | null): HeroDraft {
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

export default function HomeCmsPage() {
  const {
    hero,
    setHero,
    homePage,
    setHomePage,
    publishContent,
    saving,
    setFeedback,
  } = useAdmin();
  const [activeTab, setActiveTab] = useState<SectionTab>("hero");

  const page = homePage ?? {};

  const draft: HomePageCmsPayload & { hero: HeroDraft } = useMemo(
    () => ({
      hero: normalizeHero({
        ...(hero ?? {}),
        ...(page.hero ?? {}),
      }),
      partners: {
        ...DEFAULT_PARTNERS_DATA,
        ...(page.partners ?? {}),
        items: page.partners?.items?.length
          ? page.partners.items
          : DEFAULT_PARTNERS_DATA.items,
      },
      expertise: {
        ...DEFAULT_EXPERTISE_DATA,
        ...(page.expertise ?? {}),
        tracks: page.expertise?.tracks?.length
          ? page.expertise.tracks
          : DEFAULT_EXPERTISE_DATA.tracks,
      },
      about: { ...DEFAULT_ABOUT_SYNTHBIT_DATA, ...(page.about ?? {}) },
      testimonials: {
        ...DEFAULT_TESTIMONIALS_DATA,
        ...(page.testimonials ?? {}),
        reviews: page.testimonials?.reviews?.length
          ? page.testimonials.reviews
          : DEFAULT_TESTIMONIALS_DATA.reviews,
      },
      footer: {
        ...DEFAULT_FOOTER_DATA,
        ...(page.footer ?? {}),
        pages: page.footer?.pages?.length
          ? page.footer.pages
          : DEFAULT_FOOTER_DATA.pages,
        services: page.footer?.services?.length
          ? page.footer.services
          : DEFAULT_FOOTER_DATA.services,
      },
    }),
    [hero, page]
  );

  function updateSection<K extends keyof HomePageCmsPayload>(
    section: K,
    value: HomePageCmsPayload[K]
  ) {
    if (section === "hero") {
      const normalized = normalizeHero(value as HeroDraft);
      setHero(normalized as HomePageCmsPayload["hero"]);
      setHomePage((prev) => ({ ...(prev ?? {}), hero: normalized }));
      return;
    }
    setHomePage((prev) => ({ ...(prev ?? {}), [section]: value }));
  }

  async function handlePublishAll() {
    const normalizedHero = normalizeHero(draft.hero);
    const payloadToPublish: HomePageCmsPayload = {
      ...draft,
      hero: normalizedHero as HomePageCmsPayload["hero"],
    };

    const ok = await publishContent("home-page", payloadToPublish);
    if (ok) {
      setFeedback({
        type: "ok",
        text: "All 6 homepage sections saved to MongoDB and revalidated.",
      });
    }
  }

  function handleResetSection() {
    if (activeTab === "hero") {
      const freshHero = normalizeHero(DEFAULT_HERO);
      updateSection("hero", freshHero as HomePageCmsPayload["hero"]);
    }
    if (activeTab === "partners")
      updateSection("partners", { ...DEFAULT_PARTNERS_DATA });
    if (activeTab === "expertise")
      updateSection("expertise", { ...DEFAULT_EXPERTISE_DATA });
    if (activeTab === "about")
      updateSection("about", { ...DEFAULT_ABOUT_SYNTHBIT_DATA });
    if (activeTab === "testimonials")
      updateSection("testimonials", { ...DEFAULT_TESTIMONIALS_DATA });
    if (activeTab === "footer")
      updateSection("footer", { ...DEFAULT_FOOTER_DATA });
  }

  const inputCls =
    "w-full min-w-0 px-4 py-3 rounded-2xl border border-[#639CC5]/30 bg-[#F8FBFE] text-sm font-medium text-[#03203D] placeholder:text-[#03203D]/40 focus:bg-white focus:border-[#2B638E] focus:outline-none focus:ring-4 focus:ring-[#639CC5]/15 transition";
  const labelCls =
    "block text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#2B638E] mb-1.5";
  const cardCls =
    "bg-white/95 border border-[#639CC5]/25 rounded-[26px] p-6 space-y-5 shadow-[0_14px_34px_-24px_rgba(3,32,61,0.35)] min-w-0";

  const heroHighlight =
    draft.hero.gradientHighlight ?? draft.hero.highlightText ?? "";
  const heroPrimaryCta =
    draft.hero.primaryCtaLabel ?? draft.hero.primaryCta ?? "Explore Our Services";
  const heroSecondaryCta =
    draft.hero.secondaryCtaLabel ?? draft.hero.secondaryCta ?? "Inside SynthBit";

  return (
    <div className="sb-home-cms space-y-5 w-full max-w-none min-w-0">
      <style>{`
        .sb-home-cms { font-family: 'Manrope', sans-serif; }
        .sb-home-serif { font-family: 'Cormorant Garamond', serif; }
        .sb-publish-btn { position: relative; overflow: hidden; }
        .sb-publish-btn::after {
          content: "";
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.34), transparent);
          transform: translateX(-160%) skewX(-20deg);
          transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }
        .sb-publish-btn:hover::after {
          transform: translateX(340%) skewX(-20deg);
        }
      `}</style>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-gradient-to-br from-white via-[#F8FBFE] to-[#EAF3FC] border border-[#639CC5]/25 rounded-[26px] px-6 py-5 shadow-[0_16px_38px_-26px_rgba(3,32,61,0.35)] min-w-0">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-[1.75rem] font-extrabold tracking-[-0.035em] text-[#03203D]">
              Home Page{" "}
              <span className="sb-home-serif italic font-bold text-[#2B638E]">
                Studio
              </span>
            </h1>
            <span className="rounded-full border border-[#639CC5]/30 bg-white/85 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#2B638E]">
              home-page
            </span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#03203D]/65">
            Live multi-section editor for Hero, Partners, Expertise, About,
            Testimonials &amp; Footer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#639CC5]/35 bg-white text-xs sm:text-sm font-extrabold text-[#03203D] hover:-translate-y-0.5 hover:bg-[#EEF5FC] transition"
          >
            <span>Preview</span>
            <ExternalLink className="w-4 h-4 text-[#2B638E]" />
          </Link>
          <button
            type="button"
            onClick={handleResetSection}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#639CC5]/25 bg-white/90 text-xs sm:text-sm font-bold text-[#03203D]/80 hover:-translate-y-0.5 hover:bg-white transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#2B638E]" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublishAll}
            className="sb-publish-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] hover:-translate-y-0.5 hover:brightness-110 text-white text-xs sm:text-sm font-extrabold shadow-[0_14px_28px_-12px_rgba(3,32,61,0.6)] transition cursor-pointer disabled:opacity-60"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{saving ? "Publishing..." : "Publish All"}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto bg-white/90 p-2 rounded-[22px] border border-[#639CC5]/25 shadow-2xs min-w-0">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`group inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-[13px] font-extrabold whitespace-nowrap transition cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-[#03203D] via-[#174673] to-[#2B638E] text-white shadow-[0_10px_22px_-12px_rgba(3,32,61,0.75)]"
                  : "text-[#03203D]/75 hover:bg-[#EAF3FC] hover:text-[#03203D] hover:-translate-y-0.5"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "hero" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 min-w-0">
          <section className={`xl:col-span-7 ${cardCls}`}>
            <h2 className="text-base font-extrabold tracking-[-0.02em] text-[#03203D]">
              Hero Content
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="min-w-0">
                <label className={labelCls}>Tagline Pill</label>
                <input
                  className={inputCls}
                  value={draft.hero.tagline}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      tagline: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div className="min-w-0">
                <label className={labelCls}>Headline</label>
                <input
                  className={inputCls}
                  value={draft.hero.headline}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      headline: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div className="sm:col-span-2 min-w-0">
                <label className={labelCls}>Gradient Highlight</label>
                <input
                  className={inputCls}
                  value={heroHighlight}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      highlightText: e.target.value,
                      gradientHighlight: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div className="sm:col-span-2 min-w-0">
                <label className={labelCls}>Subheadline</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={draft.hero.subheadline}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      subheadline: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div className="min-w-0">
                <label className={labelCls}>Primary CTA</label>
                <input
                  className={inputCls}
                  value={heroPrimaryCta}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      primaryCta: e.target.value,
                      primaryCtaLabel: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
              <div className="min-w-0">
                <label className={labelCls}>Secondary CTA</label>
                <input
                  className={inputCls}
                  value={heroSecondaryCta}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      secondaryCta: e.target.value,
                      secondaryCtaLabel: e.target.value,
                    } as HomePageCmsPayload["hero"])
                  }
                />
              </div>
            </div>
          </section>

          <section className="xl:col-span-5 min-w-0 rounded-[26px] border border-[#639CC5]/30 bg-gradient-to-br from-[#F4F8FB] via-white to-[#E6EFF6] p-7 flex flex-col items-center justify-center text-center shadow-[0_16px_38px_-26px_rgba(3,32,61,0.3)]">
            <span className="inline-flex rounded-full border border-[#639CC5]/40 bg-white px-4 py-1 text-[10px] font-extrabold tracking-[0.2em] text-[#03203D] uppercase shadow-2xs">
              {draft.hero.tagline || "SOFTWARE ENGINEERED"}
            </span>
            <h3 className="mt-4 text-3xl sm:text-[2.1rem] font-extrabold tracking-[-0.03em] text-[#03203D] leading-tight break-words">
              <span className="block">{draft.hero.headline}</span>
              <span className="sb-home-serif italic font-bold bg-gradient-to-r from-[#03203D] via-[#2B638E] to-[#639CC5] bg-clip-text text-transparent">
                {heroHighlight}
              </span>
            </h3>
            {(draft.hero.showDivider ?? true) && (
              <div className="mt-2.5 flex w-56 items-center justify-center gap-1.5">
                <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#639CC5] to-[#2B638E]" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#2B638E]" />
              </div>
            )}
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#03203D]/75 break-words">
              {draft.hero.subheadline}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <span className="rounded-full bg-gradient-to-r from-[#03203D] to-[#2B638E] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-xs">
                {heroPrimaryCta} →
              </span>
              <span className="rounded-full border border-[#639CC5]/40 bg-white px-5 py-2.5 text-xs sm:text-sm font-bold text-[#03203D]">
                {heroSecondaryCta}
              </span>
            </div>
          </section>
        </div>
      )}

      {activeTab === "partners" && (
        <section className={cardCls}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-[#03203D]">
              Partnerships ({draft.partners.items.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                const next: PartnersCmsData = {
                  ...draft.partners,
                  items: [
                    ...draft.partners.items,
                    {
                      id: `partner-${Date.now()}`,
                      name: "New Partner",
                      badge: "NP",
                      category: "Industry",
                      description: "Short partner summary.",
                      href: "/services",
                      image: "/images/grace.jpg",
                    },
                  ],
                };
                updateSection("partners", next);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#E6EFF6] hover:bg-[#d8e8f5] text-[#03203D] text-xs sm:text-sm font-extrabold cursor-pointer transition"
            >
              <Plus className="w-4 h-4" /> Add Partner
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="min-w-0">
              <label className={labelCls}>Eyebrow</label>
              <input
                className={inputCls}
                value={draft.partners.eyebrow}
                onChange={(e) =>
                  updateSection("partners", {
                    ...draft.partners,
                    eyebrow: e.target.value,
                  })
                }
              />
            </div>
            <div className="min-w-0">
              <label className={labelCls}>Heading</label>
              <input
                className={inputCls}
                value={draft.partners.heading}
                onChange={(e) =>
                  updateSection("partners", {
                    ...draft.partners,
                    heading: e.target.value,
                  })
                }
              />
            </div>
            <div className="min-w-0">
              <label className={labelCls}>Highlight Word</label>
              <input
                className={inputCls}
                value={draft.partners.highlightText}
                onChange={(e) =>
                  updateSection("partners", {
                    ...draft.partners,
                    highlightText: e.target.value,
                  })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.partners.items.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-[#639CC5]/25 bg-[#F4F8FB]/80 space-y-3 min-w-0"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5 min-w-0">
                    <label className={labelCls}>Name</label>
                    <input
                      className={inputCls}
                      value={item.name}
                      onChange={(e) => {
                        const items = [...draft.partners.items];
                        items[idx] = { ...item, name: e.target.value };
                        updateSection("partners", { ...draft.partners, items });
                      }}
                    />
                  </div>
                  <div className="sm:col-span-2 min-w-0">
                    <label className={labelCls}>Badge</label>
                    <input
                      className={inputCls}
                      value={item.badge}
                      onChange={(e) => {
                        const items = [...draft.partners.items];
                        items[idx] = { ...item, badge: e.target.value };
                        updateSection("partners", { ...draft.partners, items });
                      }}
                    />
                  </div>
                  <div className="sm:col-span-4 min-w-0">
                    <label className={labelCls}>Category</label>
                    <input
                      className={inputCls}
                      value={item.category}
                      onChange={(e) => {
                        const items = [...draft.partners.items];
                        items[idx] = { ...item, category: e.target.value };
                        updateSection("partners", { ...draft.partners, items });
                      }}
                    />
                  </div>
                  <div className="sm:col-span-1 flex items-end justify-end">
                    <button
                      type="button"
                      aria-label="Remove partner"
                      onClick={() => {
                        const items = draft.partners.items.filter(
                          (_, i) => i !== idx
                        );
                        updateSection("partners", { ...draft.partners, items });
                      }}
                      className="p-2.5 text-red-600 hover:bg-red-50 rounded-xl cursor-pointer transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className={labelCls}>Logo Path</label>
                    <input
                      className={inputCls}
                      value={item.image ?? ""}
                      onChange={(e) => {
                        const items = [...draft.partners.items];
                        items[idx] = { ...item, image: e.target.value };
                        updateSection("partners", { ...draft.partners, items });
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <label className={labelCls}>Description</label>
                    <input
                      className={inputCls}
                      value={item.description}
                      onChange={(e) => {
                        const items = [...draft.partners.items];
                        items[idx] = { ...item, description: e.target.value };
                        updateSection("partners", { ...draft.partners, items });
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "expertise" && (
        <section className={cardCls}>
          <h2 className="text-base font-extrabold text-[#03203D]">
            Expertise Tracks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.expertise.tracks.map((track, idx) => (
              <div
                key={track.id}
                className="p-4 rounded-2xl border border-[#639CC5]/25 bg-[#F4F8FB]/80 space-y-3 min-w-0"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="min-w-0">
                    <label className={labelCls}>Track {track.id} Title</label>
                    <input
                      className={inputCls}
                      value={track.title}
                      onChange={(e) => {
                        const tracks = [...draft.expertise.tracks];
                        tracks[idx] = { ...track, title: e.target.value };
                        updateSection("expertise", {
                          ...draft.expertise,
                          tracks,
                        } as ExpertiseCmsData);
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <label className={labelCls}>Subtitle</label>
                    <input
                      className={inputCls}
                      value={track.shortSubtitle}
                      onChange={(e) => {
                        const tracks = [...draft.expertise.tracks];
                        tracks[idx] = {
                          ...track,
                          shortSubtitle: e.target.value,
                        };
                        updateSection("expertise", {
                          ...draft.expertise,
                          tracks,
                        } as ExpertiseCmsData);
                      }}
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Description</label>
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={track.description}
                    onChange={(e) => {
                      const tracks = [...draft.expertise.tracks];
                      tracks[idx] = { ...track, description: e.target.value };
                      updateSection("expertise", {
                        ...draft.expertise,
                        tracks,
                      } as ExpertiseCmsData);
                    }}
                  />
                </div>
                <div className="min-w-0">
                  <label className={labelCls}>Pills (comma-separated, max 3)</label>
                  <input
                    className={inputCls}
                    value={track.pills.join(", ")}
                    onChange={(e) => {
                      const pills = e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .slice(0, 3);
                      const tracks = [...draft.expertise.tracks];
                      tracks[idx] = { ...track, pills };
                      updateSection("expertise", {
                        ...draft.expertise,
                        tracks,
                      } as ExpertiseCmsData);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "about" && (
        <section className={cardCls}>
          <h2 className="text-base font-extrabold text-[#03203D]">
            About SynthBit
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className={labelCls}>Heading</label>
              <input
                className={inputCls}
                value={draft.about.heading}
                onChange={(e) =>
                  updateSection("about", {
                    ...draft.about,
                    heading: e.target.value,
                  } as AboutSynthBitCmsData)
                }
              />
            </div>
            <div className="min-w-0">
              <label className={labelCls}>Highlight Text</label>
              <input
                className={inputCls}
                value={draft.about.highlightText}
                onChange={(e) =>
                  updateSection("about", {
                    ...draft.about,
                    highlightText: e.target.value,
                  } as AboutSynthBitCmsData)
                }
              />
            </div>
            <div className="sm:col-span-2 min-w-0">
              <label className={labelCls}>Image URL</label>
              <input
                className={inputCls}
                value={draft.about.imageUrl}
                onChange={(e) =>
                  updateSection("about", {
                    ...draft.about,
                    imageUrl: e.target.value,
                  } as AboutSynthBitCmsData)
                }
              />
            </div>
            <div className="sm:col-span-2 min-w-0">
              <label className={labelCls}>Paragraph 1</label>
              <textarea
                rows={3}
                className={inputCls}
                value={draft.about.paragraphOne}
                onChange={(e) =>
                  updateSection("about", {
                    ...draft.about,
                    paragraphOne: e.target.value,
                  } as AboutSynthBitCmsData)
                }
              />
            </div>
            <div className="sm:col-span-2 min-w-0">
              <label className={labelCls}>Paragraph 2</label>
              <textarea
                rows={3}
                className={inputCls}
                value={draft.about.paragraphTwo}
                onChange={(e) =>
                  updateSection("about", {
                    ...draft.about,
                    paragraphTwo: e.target.value,
                  } as AboutSynthBitCmsData)
                }
              />
            </div>
          </div>
        </section>
      )}

      {activeTab === "testimonials" && (
        <section className={cardCls}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-[#03203D]">
              Testimonials ({draft.testimonials.reviews.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                const next: TestimonialsCmsData = {
                  ...draft.testimonials,
                  reviews: [
                    ...draft.testimonials.reviews,
                    {
                      id: `review-${Date.now()}`,
                      name: "New Client",
                      role: "Director",
                      companyTag: "Business",
                      quote: "Reliable execution and clear communication.",
                      rating: 5,
                    },
                  ],
                };
                updateSection("testimonials", next);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#E6EFF6] hover:bg-[#d8e8f5] text-[#03203D] text-xs sm:text-sm font-extrabold cursor-pointer transition"
            >
              <Plus className="w-4 h-4" /> Add Review
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {draft.testimonials.reviews.map((rev, idx) => (
              <div
                key={rev.id}
                className="p-4 rounded-2xl border border-[#639CC5]/25 bg-[#F4F8FB]/80 space-y-3 min-w-0"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    className={inputCls}
                    placeholder="Client Name"
                    value={rev.name}
                    onChange={(e) => {
                      const reviews = [...draft.testimonials.reviews];
                      reviews[idx] = { ...rev, name: e.target.value };
                      updateSection("testimonials", {
                        ...draft.testimonials,
                        reviews,
                      });
                    }}
                  />
                  <input
                    className={inputCls}
                    placeholder="Role"
                    value={rev.role}
                    onChange={(e) => {
                      const reviews = [...draft.testimonials.reviews];
                      reviews[idx] = { ...rev, role: e.target.value };
                      updateSection("testimonials", {
                        ...draft.testimonials,
                        reviews,
                      });
                    }}
                  />
                  <input
                    className={inputCls}
                    placeholder="Tag"
                    value={rev.companyTag}
                    onChange={(e) => {
                      const reviews = [...draft.testimonials.reviews];
                      reviews[idx] = { ...rev, companyTag: e.target.value };
                      updateSection("testimonials", {
                        ...draft.testimonials,
                        reviews,
                      });
                    }}
                  />
                </div>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={rev.quote}
                  onChange={(e) => {
                    const reviews = [...draft.testimonials.reviews];
                    reviews[idx] = { ...rev, quote: e.target.value };
                    updateSection("testimonials", {
                      ...draft.testimonials,
                      reviews,
                    });
                  }}
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#03203D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(rev.featured)}
                      onChange={(e) => {
                        const reviews = [...draft.testimonials.reviews];
                        reviews[idx] = { ...rev, featured: e.target.checked };
                        updateSection("testimonials", {
                          ...draft.testimonials,
                          reviews,
                        });
                      }}
                    />
                    Featured Review
                  </label>
                  <button
                    type="button"
                    aria-label="Remove review"
                    onClick={() => {
                      const reviews = draft.testimonials.reviews.filter(
                        (_, i) => i !== idx
                      );
                      updateSection("testimonials", {
                        ...draft.testimonials,
                        reviews,
                      });
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-xl cursor-pointer transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === "footer" && (
        <section className={cardCls}>
          <h2 className="text-base font-extrabold text-[#03203D]">Footer</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label className={labelCls}>Email</label>
              <input
                className={inputCls}
                value={draft.footer.email}
                onChange={(e) =>
                  updateSection("footer", {
                    ...draft.footer,
                    email: e.target.value,
                  } as FooterCmsData)
                }
              />
            </div>
            <div className="min-w-0">
              <label className={labelCls}>Phone</label>
              <input
                className={inputCls}
                value={draft.footer.phone}
                onChange={(e) =>
                  updateSection("footer", {
                    ...draft.footer,
                    phone: e.target.value,
                  } as FooterCmsData)
                }
              />
            </div>
            <div className="sm:col-span-2 min-w-0">
              <label className={labelCls}>Location</label>
              <input
                className={inputCls}
                value={draft.footer.location}
                onChange={(e) =>
                  updateSection("footer", {
                    ...draft.footer,
                    location: e.target.value,
                  } as FooterCmsData)
                }
              />
            </div>
          </div>
        </section>
      )}
    </div>
  );
}