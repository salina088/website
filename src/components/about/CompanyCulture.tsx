import { aboutData } from "../../data/about";
import { ScrollReveal } from "./ScrollReveal";

type CultureHighlight = {
  id: string;
  emoji: string;
  label: string;
};

type CultureImageSlot = {
  src: string;
  alt: string;
};

type CultureData = {
  badge: string;
  titleStart: string;
  titleHighlight: string;
  titleEnd: string;
  description: string;
  highlights: CultureHighlight[];
  images: {
    tall: CultureImageSlot;
    topRight: CultureImageSlot;
    bottomRight: CultureImageSlot;
  };
};

type CompanyCultureProps = {
  data?: unknown;
};

const DEFAULT_CULTURE: CultureData = {
  badge: "Our Culture",
  titleStart: "Crafted by ",
  titleHighlight: "Builders",
  titleEnd: ", Built for What Comes Next",
  description:
    "At Syntbit, great software starts with an environment where builders feel trusted, inspired, and challenged. We blend deep engineering discipline with open collaboration to turn ambitious ideas into lasting digital products.",
  highlights: [
    { id: "excellence", emoji: "🏆", label: "Excellence in everything we do" },
    { id: "collaboration", emoji: "🤝", label: "Collaborative & supportive environment" },
    { id: "learning", emoji: "📚", label: "Continuous learning & growth" },
    { id: "mindset", emoji: "💡", label: "Innovation-driven mindset" },
  ],
  images: {
    tall: {
      src: "/images/about/engineer.jpg",
      alt: "Syntbit engineers collaborating around laptops",
    },
    topRight: {
      src: "/images/about/product.jpg",
      alt: "Interactive product design and code review",
    },
    bottomRight: {
      src: "/images/about/dashboard.jpg",
      alt: "Real-time analytics and cloud architecture",
    },
  },
};

function normalizeImageSlot(input: unknown, fallback: CultureImageSlot): CultureImageSlot {
  if (typeof input !== "object" || input === null) {
    return fallback;
  }
  const record = input as Partial<CultureImageSlot>;
  return {
    src: typeof record.src === "string" && record.src ? record.src : fallback.src,
    alt: typeof record.alt === "string" && record.alt ? record.alt : fallback.alt,
  };
}

function normalizeCulture(input: unknown): CultureData {
  const base: CultureData =
    (aboutData as { culture?: Partial<CultureData> }).culture
      ? {
          ...DEFAULT_CULTURE,
          ...(aboutData as { culture?: Partial<CultureData> }).culture,
          images: {
            ...DEFAULT_CULTURE.images,
            ...((aboutData as { culture?: { images?: Partial<CultureData["images"]> } }).culture
              ?.images ?? {}),
          },
        }
      : DEFAULT_CULTURE;

  if (typeof input !== "object" || input === null) {
    return base;
  }

  const record = input as Partial<CultureData> & {
    highlights?: unknown[];
    images?: Partial<Record<keyof CultureData["images"], unknown>>;
  };

  const highlights =
    Array.isArray(record.highlights) && record.highlights.length > 0
      ? record.highlights.map((item, idx) => {
          const fallbackItem = base.highlights[idx] ?? base.highlights[0];
          const itemRecord =
            typeof item === "object" && item !== null
              ? (item as Partial<CultureHighlight> & { _id?: string })
              : {};
          return {
            id:
              typeof itemRecord.id === "string" && itemRecord.id
                ? itemRecord.id
                : itemRecord._id ?? fallbackItem?.id ?? `highlight-${idx}`,
            emoji:
              typeof itemRecord.emoji === "string" && itemRecord.emoji
                ? itemRecord.emoji
                : fallbackItem?.emoji ?? "✦",
            label:
              typeof itemRecord.label === "string"
                ? itemRecord.label
                : fallbackItem?.label ?? "",
          };
        })
      : base.highlights;

  return {
    badge: typeof record.badge === "string" ? record.badge : base.badge,
    titleStart:
      typeof record.titleStart === "string" ? record.titleStart : base.titleStart,
    titleHighlight:
      typeof record.titleHighlight === "string"
        ? record.titleHighlight
        : base.titleHighlight,
    titleEnd: typeof record.titleEnd === "string" ? record.titleEnd : base.titleEnd,
    description:
      typeof record.description === "string"
        ? record.description
        : base.description,
    highlights,
    images: {
      tall: normalizeImageSlot(record.images?.tall, base.images.tall),
      topRight: normalizeImageSlot(record.images?.topRight, base.images.topRight),
      bottomRight: normalizeImageSlot(record.images?.bottomRight, base.images.bottomRight),
    },
  };
}

export function CompanyCulture({ data }: CompanyCultureProps) {
  const culture = normalizeCulture(data);

  return (
    <section className="relative overflow-hidden border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#f7f8fb] via-[#eef4fc]/55 to-[#ffffff] py-16 text-[#10243d] sm:py-24">
      {/* Subtle Ice-Blue & Royal Blue Ambient Wash */}
      <div className="pointer-events-none absolute top-1/2 left-1/4 h-80 w-80 -translate-y-1/2 animate-float-glow rounded-full bg-[#83a9d7]/20 blur-3xl" />
      <div className="pointer-events-none absolute right-10 bottom-10 h-72 w-72 animate-float-glow rounded-full bg-[#4778ae]/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
        {/* Left Side: 3-Picture Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
          {/* Picture 1: Tall Featured Card */}
          <ScrollReveal variant="left" delayMs={0} className="h-full">
            <div className="group relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#83a9d7]/50 bg-[#ffffff] p-1.5 shadow-[0_14px_35px_rgba(16,36,61,0.08)] transition duration-300 hover:border-[#3569a6]/65 sm:min-h-[380px]">
              <img
                src={culture.images.tall.src}
                alt={culture.images.tall.alt}
                className="h-full w-full rounded-xl border border-[#dce5f1] object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-1.5 rounded-xl bg-gradient-to-t from-[#10243d]/25 via-transparent to-[#eef4fc]/15" />
            </div>
          </ScrollReveal>

          {/* Pictures 2 & 3: Two Stacked Cards */}
          <div className="grid grid-rows-2 gap-4">
            <ScrollReveal variant="up" delayMs={120} className="h-full">
              <div className="group relative aspect-[4/3] h-full overflow-hidden rounded-2xl border border-[#83a9d7]/50 bg-[#ffffff] p-1.5 shadow-[0_14px_35px_rgba(16,36,61,0.08)] transition duration-300 hover:border-[#3569a6]/65 sm:aspect-auto">
                <img
                  src={culture.images.topRight.src}
                  alt={culture.images.topRight.alt}
                  className="h-full w-full rounded-xl border border-[#dce5f1] object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-1.5 rounded-xl bg-gradient-to-t from-[#10243d]/20 via-transparent to-transparent" />
              </div>
            </ScrollReveal>

            <ScrollReveal variant="up" delayMs={220} className="h-full">
              <div className="group relative aspect-[4/3] h-full overflow-hidden rounded-2xl border border-[#83a9d7]/50 bg-[#ffffff] p-1.5 shadow-[0_14px_35px_rgba(16,36,61,0.08)] transition duration-300 hover:border-[#3569a6]/65 sm:aspect-auto">
                <img
                  src={culture.images.bottomRight.src}
                  alt={culture.images.bottomRight.alt}
                  className="h-full w-full rounded-xl border border-[#dce5f1] object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-1.5 rounded-xl bg-gradient-to-t from-[#10243d]/20 via-transparent to-transparent" />
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* Right Side: Written Text & Culture Highlights */}
        <div className="lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/60 bg-[#ffffff] px-4 py-1 text-xs font-semibold tracking-wider text-[#3569a6] uppercase shadow-[0_2px_8px_rgba(16,36,61,0.04)]">
            <span className="text-[#4778ae]">✳</span>
            <span>{culture.badge}</span>
          </span>

          <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[#10243d] sm:text-4xl lg:text-[42px] lg:leading-tight">
            {culture.titleStart}
            <span className="font-serif italic font-semibold text-[#3569a6]">
              {culture.titleHighlight}
            </span>
            <span className="text-[#0d2038]">{culture.titleEnd}</span>
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-[#64758a] sm:text-base">
            {culture.description}
          </p>

          <ul className="mt-7 space-y-3">
            {culture.highlights.map((item, index) => (
              <ScrollReveal key={item.id} variant="right" delayMs={index * 100}>
                <li className="flex items-center gap-3.5 rounded-xl border border-[#83a9d7]/45 bg-[#ffffff] px-4 py-3 text-sm font-medium text-[#10243d] shadow-[0_6px_18px_rgba(16,36,61,0.05)] transition duration-300 hover:translate-x-1 hover:border-[#3569a6]/65 hover:shadow-[0_12px_28px_rgba(16,36,61,0.09)]">
                  {/* Royal Blue Check Icon */}
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#83a9d7]/60 bg-[#eef4fc] text-[#3569a6]">
                    <svg
                      className="h-3.5 w-3.5"
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                    >
                      <path
                        d="M4.5 10.5l3.5 3.5 7.5-8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>

                  <span className="text-base">{item.emoji}</span>
                  <span className="text-[#4c617a]">{item.label}</span>
                </li>
              </ScrollReveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}