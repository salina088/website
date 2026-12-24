"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Compass,
  ExternalLink,
  Flag,
  Layers,
  Megaphone,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
  Users,
} from "lucide-react";

type AboutTab =
  | "hero"
  | "overview"
  | "goals"
  | "values"
  | "milestones"
  | "culture"
  | "cta";

interface CardItem {
  id?: string;
  year?: string;
  title: string;
  description: string;
  imageUrl?: string;
}

interface AboutContent {
  hero: {
    badge: string;
    lineOne: string;
    lineTwo: string;
    highlightLine: string;
    lineFour: string;
    description: string;
    images: [string, string, string];
  };
  overview: {
    badge: string;
    title: string;
    description: string;
    imageUrl: string;
    visionTitle: string;
    visionText: string;
    missionTitle: string;
    missionText: string;
  };
  goals: {
    badge: string;
    title: string;
    items: CardItem[];
  };
  values: {
    badge: string;
    title: string;
    subtitle: string;
    items: CardItem[];
  };
  milestones: {
    badge: string;
    title: string;
    subtitle: string;
    items: CardItem[];
  };
  culture: {
    badge: string;
    titleStart: string;
    titleHighlight: string;
    titleEnd: string;
    description: string;
    tallImage: string;
    topRightImage: string;
    bottomRightImage: string;
    highlights: string[];
  };
  cta: {
    badge: string;
    title: string;
    description: string;
    imageUrl: string;
    primaryButtonLabel: string;
    secondaryButtonLabel: string;
  };
}

const DEFAULT_ABOUT_CONTENT: AboutContent = {
  hero: {
    badge: "ABOUT SYNTHBIT",
    lineOne: "Our Innovation",
    lineTwo: "Hub for",
    highlightLine: "Digital",
    lineFour: "Transformation.",
    description:
      "Syntbit Technology Pvt. Ltd. is a technology company delivering innovative IT services, custom software development, AI integration, and digital solutions that help businesses improve efficiency, grow, and adapt.",
    images: [
      "/images/about/engineer.jpg",
      "/images/about/product.jpg",
      "/images/about/workspace.jpg",
    ],
  },
  overview: {
    badge: "WHO WE ARE",
    title: "Building Technology for a Smarter Tomorrow.",
    description:
      "Syntbit Technology Pvt. Ltd. is a team of passionate engineers, designers and problem-solvers, committed to building innovative and reliable digital solutions.",
    imageUrl: "/images/about/workspace.jpg",
    visionTitle: "Our Vision",
    visionText:
      "To be a leading global technology partner, recognized for innovation, excellence and positive impact in the digital world.",
    missionTitle: "Our Mission",
    missionText:
      "To deliver innovative, reliable and scalable technology solutions that create real value for our clients and communities.",
  },
  goals: {
    badge: "STRATEGIC GOALS",
    title: "Where We Are Headed",
    items: [
      {
        id: "goal-1",
        title: "Innovation First",
        description: "We turn bold ideas into scalable technology solutions.",
        imageUrl: "/images/about/workspace.jpg",
      },
      {
        id: "goal-2",
        title: "Client Focused",
        description: "Your goals, success and satisfaction are our priority.",
        imageUrl: "/images/about/product.jpg",
      },
      {
        id: "goal-3",
        title: "End-to-End Solutions",
        description: "From strategy to deployment, we've got you covered.",
        imageUrl: "/images/about/dashboard.jpg",
      },
    ],
  },
  values: {
    badge: "WHAT DRIVES US",
    title: "Our Core Values",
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
    title: "Key Milestones",
    subtitle: "A timeline of our growth and achievements",
    items: [
      {
        id: "ms-1",
        year: "2024",
        title: "Company Founded",
        description:
          "Syntbit was established with a vision to transform digital experiences.",
        imageUrl: "/images/about/workspace.jpg",
      },
      {
        id: "ms-2",
        year: "2025",
        title: "First Major Client",
        description:
          "Secured partnership with Fortune 500 company for digital transformation.",
        imageUrl: "/images/about/product.jpg",
      },
      {
        id: "ms-3",
        year: "2025",
        title: "Global Expansion",
        description:
          "Opened offices in Europe and Asia to serve international clients.",
        imageUrl: "/images/about/dashboard.jpg",
      },
    ],
  },
  culture: {
    badge: "OUR CULTURE",
    titleStart: "Crafted by",
    titleHighlight: "Builders",
    titleEnd: ", Built for What Comes Next",
    description:
      "At Syntbit, great software starts with an environment where builders feel trusted, inspired, and challenged.",
    tallImage: "/images/about/engineer.jpg",
    topRightImage: "/images/about/product.jpg",
    bottomRightImage: "/images/about/dashboard.jpg",
    highlights: [
      "Excellence in everything we do",
      "Collaborative & supportive environment",
      "Continuous learning & growth",
      "Innovation-driven mindset",
    ],
  },
  cta: {
    badge: "READY TO BUILD?",
    title: "Let's Transform Your Digital Presence Together.",
    description:
      "Partner with Syntbit Technology Pvt. Ltd. for custom software, AI integration, and scalable digital solutions tailored to your goals.",
    imageUrl: "/images/about/workspace.jpg",
    primaryButtonLabel: "Start a Project",
    secondaryButtonLabel: "Explore Services",
  },
};

const TABS: Array<{
  id: AboutTab;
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

const INPUT_CLASS =
  "mt-1 w-full rounded-xl border border-[#dce6f2] bg-white px-3.5 py-2.5 text-sm text-[#10243d] outline-none transition focus:border-[#3569a6]";
const LABEL_CLASS =
  "block text-[11px] font-bold tracking-wider text-[#64758a] uppercase";

function safeImg(src: string | undefined, fallback: string): string {
  return src && src.trim() ? src.trim() : fallback;
}

function hydrateContent(raw: unknown): AboutContent {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;
  const nested = (
    src.content && typeof src.content === "object" ? src.content : src
  ) as Record<string, any>;

  const heroImages = Array.isArray(nested.hero?.images)
    ? nested.hero.images
    : [];

  return {
    hero: {
      ...DEFAULT_ABOUT_CONTENT.hero,
      ...(nested.hero ?? {}),
      images: [
        safeImg(heroImages[0] ?? nested.culture?.tallImage, DEFAULT_ABOUT_CONTENT.hero.images[0]),
        safeImg(heroImages[1] ?? nested.culture?.topRightImage, DEFAULT_ABOUT_CONTENT.hero.images[1]),
        safeImg(heroImages[2] ?? nested.hero?.imageUrl, DEFAULT_ABOUT_CONTENT.hero.images[2]),
      ],
    },
    overview: {
      ...DEFAULT_ABOUT_CONTENT.overview,
      ...(nested.overview ?? {}),
      imageUrl: safeImg(
        nested.overview?.imageUrl ?? nested.overview?.image,
        DEFAULT_ABOUT_CONTENT.overview.imageUrl
      ),
    },
    goals: {
      ...DEFAULT_ABOUT_CONTENT.goals,
      ...(Array.isArray(nested.goals) ? { items: nested.goals } : nested.goals ?? {}),
      items: Array.isArray(nested.goals?.items)
        ? nested.goals.items
        : Array.isArray(nested.goals)
          ? nested.goals
          : DEFAULT_ABOUT_CONTENT.goals.items,
    },
    values: {
      ...DEFAULT_ABOUT_CONTENT.values,
      ...(nested.values ?? {}),
      items: Array.isArray(nested.values?.items)
        ? nested.values.items
        : DEFAULT_ABOUT_CONTENT.values.items,
    },
    milestones: {
      ...DEFAULT_ABOUT_CONTENT.milestones,
      ...(nested.milestones ?? {}),
      items: Array.isArray(nested.milestones?.items)
        ? nested.milestones.items
        : DEFAULT_ABOUT_CONTENT.milestones.items,
    },
    culture: {
      ...DEFAULT_ABOUT_CONTENT.culture,
      ...(nested.culture ?? {}),
      tallImage: safeImg(nested.culture?.tallImage, DEFAULT_ABOUT_CONTENT.culture.tallImage),
      topRightImage: safeImg(nested.culture?.topRightImage, DEFAULT_ABOUT_CONTENT.culture.topRightImage),
      bottomRightImage: safeImg(nested.culture?.bottomRightImage, DEFAULT_ABOUT_CONTENT.culture.bottomRightImage),
      highlights: Array.isArray(nested.culture?.highlights)
        ? nested.culture.highlights
        : DEFAULT_ABOUT_CONTENT.culture.highlights,
    },
    cta: {
      ...DEFAULT_ABOUT_CONTENT.cta,
      ...(nested.cta ?? {}),
      imageUrl: safeImg(nested.cta?.imageUrl, DEFAULT_ABOUT_CONTENT.cta.imageUrl),
    },
  };
}

function SectionImg({
  src,
  fallback,
  alt,
  className,
}: {
  src?: string;
  fallback: string;
  alt: string;
  className: string;
}) {
  return (
    <img
      src={safeImg(src, fallback)}
      alt={alt}
      className={className}
      onError={(e) => {
        if (!e.currentTarget.dataset.fb) {
          e.currentTarget.dataset.fb = "1";
          e.currentTarget.src = fallback;
        }
      }}
    />
  );
}

function SectionPreview({
  tab,
  content,
}: {
  tab: AboutTab;
  content: AboutContent;
}) {
  switch (tab) {
    case "hero":
      return (
        <div className="rounded-2xl border border-[#dce6f2] bg-[#f7fafe] p-5">
          <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
            <div className="space-y-2.5 md:col-span-7">
              <span className="inline-block rounded-full border border-[#c6d8ec] bg-white px-3 py-1 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
                {content.hero.badge}
              </span>
              <h3 className="font-serif text-2xl leading-tight font-bold text-[#10243d]">
                {content.hero.lineOne} {content.hero.lineTwo}{" "}
                <span className="italic text-[#2b638e]">{content.hero.highlightLine}</span>{" "}
                {content.hero.lineFour}
              </h3>
              <p className="text-xs text-[#64758a]">{content.hero.description}</p>
            </div>
            <div className="grid grid-cols-3 items-end gap-2 md:col-span-5">
              <SectionImg
                src={content.hero.images[0]}
                fallback="/images/about/engineer.jpg"
                alt="Hero 1"
                className="h-32 w-full rounded-full border border-[#dce6f2] object-cover"
              />
              <SectionImg
                src={content.hero.images[1]}
                fallback="/images/about/product.jpg"
                alt="Hero 2"
                className="h-36 w-full rounded-full border border-[#dce6f2] object-cover"
              />
              <SectionImg
                src={content.hero.images[2]}
                fallback="/images/about/workspace.jpg"
                alt="Hero 3"
                className="h-40 w-full rounded-full border border-[#dce6f2] object-cover"
              />
            </div>
          </div>
        </div>
      );

    case "overview":
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-[#dce6f2] bg-white p-5">
            <span className="inline-block rounded-full border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
              {content.overview.badge}
            </span>
            <h3 className="font-serif text-xl font-bold text-[#10243d]">
              {content.overview.title}
            </h3>
            <p className="text-xs text-[#64758a]">{content.overview.description}</p>
            <SectionImg
              src={content.overview.imageUrl}
              fallback="/images/about/workspace.jpg"
              alt="Overview"
              className="h-40 w-full rounded-xl border border-[#dce6f2] object-cover"
            />
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl border border-[#dce6f2] bg-white p-4">
              <div className="text-sm font-bold text-[#10243d]">{content.overview.visionTitle}</div>
              <p className="mt-1 text-xs text-[#64758a]">{content.overview.visionText}</p>
            </div>
            <div className="rounded-2xl border border-[#dce6f2] bg-white p-4">
              <div className="text-sm font-bold text-[#10243d]">{content.overview.missionTitle}</div>
              <p className="mt-1 text-xs text-[#64758a]">{content.overview.missionText}</p>
            </div>
          </div>
        </div>
      );

    case "goals":
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {content.goals.items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="space-y-2 rounded-2xl border border-[#dce6f2] bg-white p-4"
              >
                <SectionImg
                  src={item.imageUrl}
                  fallback="/images/about/workspace.jpg"
                  alt={item.title}
                  className="h-24 w-full rounded-xl border border-[#dce6f2] object-cover"
                />
                <div className="text-sm font-bold text-[#10243d]">{item.title}</div>
                <p className="text-xs text-[#64758a]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      );

    case "values":
      return (
        <div className="space-y-3 rounded-2xl border border-[#dce6f2] bg-white p-5">
          <div className="text-center">
            <span className="inline-block rounded-full border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
              {content.values.badge}
            </span>
            <h3 className="mt-1 font-serif text-xl font-bold text-[#10243d]">
              {content.values.title}
            </h3>
            <p className="text-xs text-[#64758a]">{content.values.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {content.values.items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-4 text-center"
              >
                <div className="text-sm font-bold text-[#10243d]">{item.title}</div>
                <p className="mt-1 text-xs text-[#64758a]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      );

    case "milestones":
      return (
        <div className="space-y-3 rounded-2xl border border-[#dce6f2] bg-white p-5">
          <div className="text-center">
            <span className="inline-block rounded-full border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
              {content.milestones.badge}
            </span>
            <h3 className="mt-1 font-serif text-xl font-bold text-[#10243d]">
              {content.milestones.title}
            </h3>
          </div>
          <div className="space-y-3 border-l-2 border-[#c6d8ec] pl-4">
            {content.milestones.items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="grid grid-cols-1 items-center gap-3 rounded-2xl border border-[#dce6f2] bg-[#f9fbfe] p-4 sm:grid-cols-12"
              >
                <div className="sm:col-span-8">
                  <span className="inline-block rounded-full bg-[#eef4fc] px-2.5 py-0.5 text-[10px] font-bold text-[#3569a6]">
                    {item.year}
                  </span>
                  <div className="mt-1 text-sm font-bold text-[#10243d]">{item.title}</div>
                  <p className="text-xs text-[#64758a]">{item.description}</p>
                </div>
                <div className="sm:col-span-4">
                  <SectionImg
                    src={item.imageUrl}
                    fallback="/images/about/dashboard.jpg"
                    alt={item.title}
                    className="h-20 w-full rounded-xl border border-[#dce6f2] object-cover"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case "culture":
      return (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#dce6f2] bg-white p-5 md:grid-cols-12">
          <div className="grid grid-cols-2 gap-2 md:col-span-6">
            <SectionImg
              src={content.culture.tallImage}
              fallback="/images/about/engineer.jpg"
              alt="Culture tall"
              className="row-span-2 h-full min-h-44 w-full rounded-2xl border border-[#dce6f2] object-cover"
            />
            <SectionImg
              src={content.culture.topRightImage}
              fallback="/images/about/product.jpg"
              alt="Culture top"
              className="h-20 w-full rounded-2xl border border-[#dce6f2] object-cover"
            />
            <SectionImg
              src={content.culture.bottomRightImage}
              fallback="/images/about/dashboard.jpg"
              alt="Culture bottom"
              className="h-20 w-full rounded-2xl border border-[#dce6f2] object-cover"
            />
          </div>
          <div className="space-y-2.5 md:col-span-6">
            <span className="inline-block rounded-full border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
              {content.culture.badge}
            </span>
            <h3 className="font-serif text-xl font-bold text-[#10243d]">
              {content.culture.titleStart}{" "}
              <span className="italic text-[#2b638e]">{content.culture.titleHighlight}</span>
              {content.culture.titleEnd}
            </h3>
            <p className="text-xs text-[#64758a]">{content.culture.description}</p>
            <div className="space-y-1.5">
              {content.culture.highlights.map((h, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#dce6f2] bg-[#f9fbfe] px-3 py-2 text-xs text-[#10243d]"
                >
                  {h}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case "cta":
      return (
        <div className="space-y-3 rounded-2xl border border-[#dce6f2] bg-gradient-to-b from-[#f4f8fd] to-[#e9f1fb] p-6 text-center">
          <span className="inline-block rounded-full border border-[#c6d8ec] bg-white px-3 py-1 text-[10px] font-bold tracking-wider text-[#3569a6] uppercase">
            {content.cta.badge}
          </span>
          <h3 className="font-serif text-2xl font-bold text-[#10243d]">
            {content.cta.title}
          </h3>
          <p className="mx-auto max-w-xl text-xs text-[#64758a]">
            {content.cta.description}
          </p>
          <SectionImg
            src={content.cta.imageUrl}
            fallback="/images/about/workspace.jpg"
            alt="CTA"
            className="mx-auto h-28 w-full max-w-md rounded-xl border border-[#dce6f2] object-cover"
          />
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <span className="rounded-full bg-[#10243d] px-4 py-2 text-xs font-semibold text-white">
              {content.cta.primaryButtonLabel}
            </span>
            <span className="rounded-full border border-[#c6d8ec] bg-white px-4 py-2 text-xs font-semibold text-[#10243d]">
              {content.cta.secondaryButtonLabel}
            </span>
          </div>
        </div>
      );
  }
}

export function AboutPageStudio() {
  const [content, setContent] = useState<AboutContent>(DEFAULT_ABOUT_CONTENT);
  const [activeTab, setActiveTab] = useState<AboutTab>("hero");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/about-page", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data) setContent(hydrateContent(data));
      }
    } catch {
      setStatus({ type: "error", text: "Failed to load About page CMS." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  async function handlePublishAll() {
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/about-page", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error(`Publish failed (${res.status})`);
      setStatus({ type: "success", text: "About Page CMS published." });
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Publish failed.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#dce6f2] bg-white p-5">
        <span className="inline-block rounded-full border border-[#c6d8ec] bg-[#f4f8fd] px-3 py-1 text-[11px] font-bold tracking-wider text-[#3569a6] uppercase">
          CMS KEY: ABOUT-PAGE
        </span>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#10243d]">
              About Page{" "}
              <span className="font-serif italic text-[#2b638e]">Studio</span>
            </h2>
            <p className="text-sm text-[#64758a]">
              Section-aware editor &amp; preview for Hero, Overview, Goals,
              Values, Milestones, Culture &amp; CTA.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/about"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-white px-4 py-2 text-xs font-semibold text-[#10243d]"
            >
              <span>Preview</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setContent(DEFAULT_ABOUT_CONTENT)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c6d8ec] bg-white px-4 py-2 text-xs font-semibold text-[#10243d]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={loadContent}
              aria-label="Reload"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#c6d8ec] bg-white text-[#10243d]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              type="button"
              onClick={handlePublishAll}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#10243d] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Publishing..." : "Publish All"}</span>
            </button>
          </div>
        </div>
      </div>

      {status && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm ${
            status.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{status.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 rounded-2xl border border-[#dce6f2] bg-white p-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#10243d] text-white"
                  : "text-[#10243d] hover:bg-[#eef4fc]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Editor */}
      <div className="rounded-2xl border border-[#dce6f2] bg-white p-5">
        {activeTab === "hero" && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#10243d]">Hero Content</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={LABEL_CLASS}>
                Badge
                <input
                  className={INPUT_CLASS}
                  value={content.hero.badge}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, hero: { ...c.hero, badge: e.target.value } }))
                  }
                />
              </label>
              <label className={LABEL_CLASS}>
                Line One
                <input
                  className={INPUT_CLASS}
                  value={content.hero.lineOne}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, hero: { ...c.hero, lineOne: e.target.value } }))
                  }
                />
              </label>
              <label className={LABEL_CLASS}>
                Line Two
                <input
                  className={INPUT_CLASS}
                  value={content.hero.lineTwo}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, hero: { ...c.hero, lineTwo: e.target.value } }))
                  }
                />
              </label>
              <label className={LABEL_CLASS}>
                Highlight Line
                <input
                  className={INPUT_CLASS}
                  value={content.hero.highlightLine}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      hero: { ...c.hero, highlightLine: e.target.value },
                    }))
                  }
                />
              </label>
              <label className={LABEL_CLASS}>
                Line Four
                <input
                  className={INPUT_CLASS}
                  value={content.hero.lineFour}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, hero: { ...c.hero, lineFour: e.target.value } }))
                  }
                />
              </label>
              <label className={LABEL_CLASS}>
                Hero Image 3 URL
                <input
                  className={INPUT_CLASS}
                  value={content.hero.images[2]}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      hero: {
                        ...c.hero,
                        images: [c.hero.images[0], c.hero.images[1], e.target.value],
                      },
                    }))
                  }
                />
              </label>
            </div>
            <label className={LABEL_CLASS}>
              Description
              <textarea
                rows={3}
                className={INPUT_CLASS}
                value={content.hero.description}
                onChange={(e) =>
                  setContent((c) => ({ ...c, hero: { ...c.hero, description: e.target.value } }))
                }
              />
            </label>
          </div>
        )}

        {activeTab === "overview" && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#10243d]">Overview Content</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={LABEL_CLASS}>
                Badge
                <input
                  className={INPUT_CLASS}
                  value={content.overview.badge}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      overview: { ...c.overview, badge: e.target.value },
                    }))
                  }
                />
              </label>
              <label className={LABEL_CLASS}>
                Title
                <input
                  className={INPUT_CLASS}
                  value={content.overview.title}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      overview: { ...c.overview, title: e.target.value },
                    }))
                  }
                />
              </label>
            </div>
            <label className={LABEL_CLASS}>
              Image URL
              <input
                className={INPUT_CLASS}
                value={content.overview.imageUrl}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    overview: { ...c.overview, imageUrl: e.target.value },
                  }))
                }
              />
            </label>
            <label className={LABEL_CLASS}>
              Description
              <textarea
                rows={3}
                className={INPUT_CLASS}
                value={content.overview.description}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    overview: { ...c.overview, description: e.target.value },
                  }))
                }
              />
            </label>
          </div>
        )}

        {activeTab === "goals" && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-[#10243d]">Goals Content</h3>
            {content.goals.items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#dce6f2] bg-[#f9fbfe] p-4 sm:grid-cols-3"
              >
                <label className={LABEL_CLASS}>
                  Goal #{idx + 1} Title
                  <input
                    className={INPUT_CLASS}
                    value={item.title}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.goals.items];
                        items[idx] = { ...items[idx], title: e.target.value };
                        return { ...c, goals: { ...c.goals, items } };
                      })
                    }
                  />
                </label>
                <label className={LABEL_CLASS}>
                  Image URL
                  <input
                    className={INPUT_CLASS}
                    value={item.imageUrl ?? ""}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.goals.items];
                        items[idx] = { ...items[idx], imageUrl: e.target.value };
                        return { ...c, goals: { ...c.goals, items } };
                      })
                    }
                  />
                </label>
                <label className={LABEL_CLASS}>
                  Description
                  <input
                    className={INPUT_CLASS}
                    value={item.description}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.goals.items];
                        items[idx] = { ...items[idx], description: e.target.value };
                        return { ...c, goals: { ...c.goals, items } };
                      })
                    }
                  />
                </label>
              </div>
            ))}
          </div>
        )}

        {activeTab === "values" && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-[#10243d]">Values Content</h3>
            {content.values.items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#dce6f2] bg-[#f9fbfe] p-4 sm:grid-cols-2"
              >
                <label className={LABEL_CLASS}>
                  Value #{idx + 1} Title
                  <input
                    className={INPUT_CLASS}
                    value={item.title}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.values.items];
                        items[idx] = { ...items[idx], title: e.target.value };
                        return { ...c, values: { ...c.values, items } };
                      })
                    }
                  />
                </label>
                <label className={LABEL_CLASS}>
                  Description
                  <input
                    className={INPUT_CLASS}
                    value={item.description}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.values.items];
                        items[idx] = { ...items[idx], description: e.target.value };
                        return { ...c, values: { ...c.values, items } };
                      })
                    }
                  />
                </label>
              </div>
            ))}
          </div>
        )}

        {activeTab === "milestones" && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-[#10243d]">Milestones Content</h3>
            {content.milestones.items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="grid grid-cols-1 gap-3 rounded-xl border border-[#dce6f2] bg-[#f9fbfe] p-4 sm:grid-cols-4"
              >
                <label className={LABEL_CLASS}>
                  Year
                  <input
                    className={INPUT_CLASS}
                    value={item.year ?? ""}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.milestones.items];
                        items[idx] = { ...items[idx], year: e.target.value };
                        return { ...c, milestones: { ...c.milestones, items } };
                      })
                    }
                  />
                </label>
                <label className={LABEL_CLASS}>
                  Title
                  <input
                    className={INPUT_CLASS}
                    value={item.title}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.milestones.items];
                        items[idx] = { ...items[idx], title: e.target.value };
                        return { ...c, milestones: { ...c.milestones, items } };
                      })
                    }
                  />
                </label>
                <label className={LABEL_CLASS}>
                  Image URL
                  <input
                    className={INPUT_CLASS}
                    value={item.imageUrl ?? ""}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.milestones.items];
                        items[idx] = { ...items[idx], imageUrl: e.target.value };
                        return { ...c, milestones: { ...c.milestones, items } };
                      })
                    }
                  />
                </label>
                <label className={LABEL_CLASS}>
                  Description
                  <input
                    className={INPUT_CLASS}
                    value={item.description}
                    onChange={(e) =>
                      setContent((c) => {
                        const items = [...c.milestones.items];
                        items[idx] = { ...items[idx], description: e.target.value };
                        return { ...c, milestones: { ...c.milestones, items } };
                      })
                    }
                  />
                </label>
              </div>
            ))}
          </div>
        )}

        {activeTab === "culture" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className={LABEL_CLASS}>
              Tall Image
              <input
                className={INPUT_CLASS}
                value={content.culture.tallImage}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    culture: { ...c.culture, tallImage: e.target.value },
                  }))
                }
              />
            </label>
            <label className={LABEL_CLASS}>
              Top-Right Image
              <input
                className={INPUT_CLASS}
                value={content.culture.topRightImage}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    culture: { ...c.culture, topRightImage: e.target.value },
                  }))
                }
              />
            </label>
            <label className={LABEL_CLASS}>
              Bottom-Right Image
              <input
                className={INPUT_CLASS}
                value={content.culture.bottomRightImage}
                onChange={(e) =>
                  setContent((c) => ({
                    ...c,
                    culture: { ...c.culture, bottomRightImage: e.target.value },
                  }))
                }
              />
            </label>
          </div>
        )}

        {activeTab === "cta" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className={LABEL_CLASS}>
              Title
              <input
                className={INPUT_CLASS}
                value={content.cta.title}
                onChange={(e) =>
                  setContent((c) => ({ ...c, cta: { ...c.cta, title: e.target.value } }))
                }
              />
            </label>
            <label className={LABEL_CLASS}>
              Image URL
              <input
                className={INPUT_CLASS}
                value={content.cta.imageUrl}
                onChange={(e) =>
                  setContent((c) => ({ ...c, cta: { ...c.cta, imageUrl: e.target.value } }))
                }
              />
            </label>
          </div>
        )}
      </div>

      {/* Section-specific preview (replaces the single Hero box) */}
      <SectionPreview key={activeTab} tab={activeTab} content={content} />
    </div>
  );
}

export default AboutPageStudio;