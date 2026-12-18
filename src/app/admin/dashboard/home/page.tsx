"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  const safeHero = hero ?? DEFAULT_HERO;

  const draft: HomePageCmsPayload = useMemo(
    () => ({
      hero: { ...DEFAULT_HERO, ...(page.hero ?? {}), ...safeHero },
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
      footer: { ...DEFAULT_FOOTER_DATA, ...(page.footer ?? {}) },
    }),
    [safeHero, page]
  );

  useEffect(() => {
    setHomePage((prev) => {
      const safePrev = prev ?? {};
      return {
        ...safePrev,
        hero: { ...DEFAULT_HERO, ...(safePrev.hero ?? {}), ...safeHero },
      };
    });
  }, [safeHero, setHomePage]);

  function updateSection<K extends keyof HomePageCmsPayload>(
    section: K,
    value: HomePageCmsPayload[K]
  ) {
    if (section === "hero") {
      setHero(value as HomePageCmsPayload["hero"]);
    }
    setHomePage((prev) => ({ ...(prev ?? {}), [section]: value }));
  }

  async function handlePublishAll() {
    const okMain = await publishContent("home-page", draft);
    if (!okMain) return;
    const okHero = await publishContent("home-hero", draft.hero);
    if (okHero) {
      setFeedback({
        type: "ok",
        text: "All 6 homepage sections saved to MongoDB and revalidated.",
      });
    }
  }

  function handleResetSection() {
    if (activeTab === "hero") updateSection("hero", { ...DEFAULT_HERO });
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
    "w-full px-3 py-2 rounded-xl border border-[#639CC5]/30 bg-[#F9FBFD] text-sm text-[#03203D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#639CC5] transition";
  const labelCls =
    "block text-[11px] font-bold uppercase tracking-wider text-[#2B638E] mb-1";

  return (
    <div className="space-y-3 w-full max-w-7xl">
      {/* Compact Header & Action Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between bg-white border border-[#639CC5]/25 rounded-2xl px-4 py-3 shadow-2xs">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-[family-name:var(--font-heading)] text-lg font-extrabold text-[#03203D]">
              Home Page CMS
            </h1>
            <span className="rounded-full bg-[#E6EFF6] px-2.5 py-0.5 text-[10px] font-bold text-[#03203D]">
              home-page
            </span>
          </div>
          <p className="text-xs text-[#03203D]/65 truncate">
            Live multi-section editor for Hero, Partners, Expertise, About,
            Testimonials &amp; Footer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#639CC5]/35 bg-[#F4F8FB] text-xs font-bold text-[#03203D] hover:bg-[#E6EFF6] transition"
          >
            <span>Preview</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#2B638E]" />
          </Link>
          <button
            type="button"
            onClick={handleResetSection}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#03203D]/80 hover:bg-slate-50 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handlePublishAll}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] hover:from-[#0A2E54] hover:to-[#3A78A8] text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:opacity-60"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{saving ? "Publishing..." : "Publish All"}</span>
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto bg-white p-1.5 rounded-2xl border border-[#639CC5]/25">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-[#03203D] to-[#2B638E] text-white shadow-xs"
                  : "text-[#03203D]/70 hover:bg-[#E6EFF6] hover:text-[#03203D]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. HERO + LIVE PREVIEW */}
      {activeTab === "hero" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <section className="xl:col-span-7 bg-white border border-[#639CC5]/25 rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-[#03203D]">
              Hero Content
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Tagline Pill</label>
                <input
                  className={inputCls}
                  value={draft.hero.tagline}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      tagline: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Headline</label>
                <input
                  className={inputCls}
                  value={draft.hero.headline}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      headline: e.target.value,
                    })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Gradient Highlight</label>
                <input
                  className={inputCls}
                  value={draft.hero.highlightText ?? ""}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      highlightText: e.target.value,
                    })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>Subheadline</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={draft.hero.subheadline}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      subheadline: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Primary CTA</label>
                <input
                  className={inputCls}
                  value={draft.hero.primaryCta}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      primaryCta: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Secondary CTA</label>
                <input
                  className={inputCls}
                  value={draft.hero.secondaryCta}
                  onChange={(e) =>
                    updateSection("hero", {
                      ...draft.hero,
                      secondaryCta: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </section>

          <section className="xl:col-span-5 rounded-2xl border border-[#639CC5]/30 bg-gradient-to-br from-[#F4F8FB] via-white to-[#E6EFF6] p-5 flex flex-col justify-between">
            <div>
              <span className="inline-flex rounded-full border border-[#639CC5]/40 bg-white px-3 py-1 text-[10px] font-extrabold tracking-widest text-[#03203D] uppercase">
                {draft.hero.tagline || "SYNTHBIT"}
              </span>
              <h3 className="mt-3 font-[family-name:var(--font-heading)] text-2xl font-extrabold text-[#03203D] leading-tight">
                {draft.hero.headline}{" "}
                <span className="bg-gradient-to-r from-[#03203D] to-[#639CC5] bg-clip-text text-transparent">
                  {draft.hero.highlightText}
                </span>
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-[#03203D]/75">
                {draft.hero.subheadline}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-xl bg-gradient-to-r from-[#03203D] to-[#2B638E] px-4 py-2 text-xs font-bold text-white">
                {draft.hero.primaryCta}
              </span>
              <span className="rounded-xl border border-[#639CC5]/40 bg-white px-4 py-2 text-xs font-bold text-[#03203D]">
                {draft.hero.secondaryCta}
              </span>
            </div>
          </section>
        </div>
      )}

      {/* 2. PARTNERS */}
      {activeTab === "partners" && (
        <section className="bg-white border border-[#639CC5]/25 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#03203D]">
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
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E6EFF6] hover:bg-[#d8e8f5] text-[#03203D] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Partner
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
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
            <div>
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
            <div>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draft.partners.items.map((item, idx) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-[#639CC5]/25 bg-[#F4F8FB]/70 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-5">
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
                  <div className="sm:col-span-2">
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
                  <div className="sm:col-span-4">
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
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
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
                  <div>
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

      {/* 3. EXPERTISE */}
      {activeTab === "expertise" && (
        <section className="bg-white border border-[#639CC5]/25 rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-extrabold text-[#03203D]">
            Expertise Tracks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draft.expertise.tracks.map((track, idx) => (
              <div
                key={track.id}
                className="p-3.5 rounded-xl border border-[#639CC5]/25 bg-[#F4F8FB]/70 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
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
                  <div>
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
                <div>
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
                <div>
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

      {/* 4. ABOUT SYNTHBIT */}
      {activeTab === "about" && (
        <section className="bg-white border border-[#639CC5]/25 rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-extrabold text-[#03203D]">
            About SynthBit
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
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
            <div>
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
            <div className="sm:col-span-2">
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
            <div className="sm:col-span-2">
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
            <div className="sm:col-span-2">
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

      {/* 5. TESTIMONIALS */}
      {activeTab === "testimonials" && (
        <section className="bg-white border border-[#639CC5]/25 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#03203D]">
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
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E6EFF6] hover:bg-[#d8e8f5] text-[#03203D] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add Review
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {draft.testimonials.reviews.map((rev, idx) => (
              <div
                key={rev.id}
                className="p-3.5 rounded-xl border border-[#639CC5]/25 bg-[#F4F8FB]/70 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-[#03203D] cursor-pointer">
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
                    Featured card
                  </label>
                  <button
                    type="button"
                    aria-label="Remove testimonial"
                    onClick={() => {
                      const reviews = draft.testimonials.reviews.filter(
                        (_, i) => i !== idx
                      );
                      updateSection("testimonials", {
                        ...draft.testimonials,
                        reviews,
                      });
                    }}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. FOOTER */}
      {activeTab === "footer" && (
        <section className="bg-white border border-[#639CC5]/25 rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-extrabold text-[#03203D]">Footer</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Address</label>
              <input
                className={inputCls}
                value={draft.footer.address}
                onChange={(e) =>
                  updateSection("footer", {
                    ...draft.footer,
                    address: e.target.value,
                  } as FooterCmsData)
                }
              />
            </div>
            <div>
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
            <div>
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
            <div>
              <label className={labelCls}>Copyright Owner</label>
              <input
                className={inputCls}
                value={draft.footer.copyrightOwner}
                onChange={(e) =>
                  updateSection("footer", {
                    ...draft.footer,
                    copyrightOwner: e.target.value,
                  } as FooterCmsData)
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Tagline</label>
              <textarea
                rows={2}
                className={inputCls}
                value={draft.footer.tagline}
                onChange={(e) =>
                  updateSection("footer", {
                    ...draft.footer,
                    tagline: e.target.value,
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