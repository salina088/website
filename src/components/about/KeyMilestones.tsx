import { aboutData } from "../../data/about";
import { ScrollReveal } from "./ScrollReveal";

type MilestonesData = typeof aboutData.milestones;
type MilestoneItem = MilestonesData["items"][number];

type KeyMilestonesProps = {
  data?: unknown;
};

function normalizeMilestones(input: unknown): MilestonesData {
  const fallback = aboutData.milestones;

  if (Array.isArray(input)) {
    const items = input.map((item, index) => {
      const base = fallback.items[index] ?? fallback.items[0];
      const record =
        typeof item === "object" && item !== null
          ? (item as Partial<MilestoneItem> & { _id?: string })
          : {};

      return {
        id:
          typeof record.id === "string" && record.id
            ? record.id
            : record._id ?? base?.id ?? `milestone-${index}`,
        year: typeof record.year === "string" ? record.year : base?.year ?? "",
        title: typeof record.title === "string" ? record.title : base?.title ?? "",
        description:
          typeof record.description === "string"
            ? record.description
            : base?.description ?? "",
      };
    });

    return {
      ...fallback,
      items: items.length > 0 ? items : fallback.items,
    };
  }

  const record =
    typeof input === "object" && input !== null
      ? (input as Partial<MilestonesData> & { items?: unknown[] })
      : {};

  const rawItems = Array.isArray(record.items) ? record.items : fallback.items;
  const items = rawItems.map((item, index) => {
    const base = fallback.items[index] ?? fallback.items[0];
    const itemRecord =
      typeof item === "object" && item !== null
        ? (item as Partial<MilestoneItem> & { _id?: string })
        : {};

    return {
      id:
        typeof itemRecord.id === "string" && itemRecord.id
          ? itemRecord.id
          : itemRecord._id ?? base?.id ?? `milestone-${index}`,
      year:
        typeof itemRecord.year === "string"
          ? itemRecord.year
          : base?.year ?? "",
      title:
        typeof itemRecord.title === "string"
          ? itemRecord.title
          : base?.title ?? "",
      description:
        typeof itemRecord.description === "string"
          ? itemRecord.description
          : base?.description ?? "",
    };
  });

  return {
    badge: typeof record.badge === "string" ? record.badge : fallback.badge,
    title: typeof record.title === "string" ? record.title : fallback.title,
    subtitle:
      typeof record.subtitle === "string" ? record.subtitle : fallback.subtitle,
    items: items.length > 0 ? items : fallback.items,
  };
}

export function KeyMilestones({ data }: KeyMilestonesProps) {
  const milestones = normalizeMilestones(data);

  return (
    <section className="relative border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#eef4fc]/55 via-[#f7f8fb] to-[#ffffff] py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/60 bg-[#ffffff] px-4 py-1 text-xs font-semibold tracking-wider text-[#3569a6] uppercase shadow-[0_2px_8px_rgba(16,36,61,0.04)]">
            <span className="text-[#4778ae]">✳</span>
            <span>{milestones.badge}</span>
          </span>
          <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[#10243d] sm:text-4xl">
            {milestones.title}
          </h2>
          <p className="mt-3 text-sm text-[#64758a] sm:text-base">
            {milestones.subtitle}
          </p>
        </div>

        <div className="relative mt-14 space-y-8 before:absolute before:top-2 before:bottom-2 before:left-4 before:w-px before:bg-gradient-to-b before:from-[#83a9d7]/40 before:via-[#3569a6]/65 before:to-[#537ca9]/35 md:before:left-1/2 md:before:-translate-x-1/2">
          {milestones.items.map((item, idx) => {
            const isLeft = idx % 2 === 0;
            return (
              <ScrollReveal
                key={item.id}
                variant={isLeft ? "left" : "right"}
                delayMs={idx * 100}
              >
                <div className="relative flex flex-col md:flex-row md:items-center md:justify-between">
                  {/* Center Timeline Dot */}
                  <span className="absolute top-6 left-4 z-10 h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-[#3569a6] bg-[#ffffff] shadow-[0_0_0_4px_rgba(53,105,166,0.16)] md:left-1/2" />

                  <div
                    className={`ml-10 md:ml-0 md:w-[45%] ${
                      isLeft ? "md:text-right" : "md:ml-auto md:text-left"
                    }`}
                  >
                    <div className="rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-6 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)]">
                      <span className="inline-block rounded-full border border-[#83a9d7]/60 bg-[#eef4fc] px-3 py-0.5 text-xs font-semibold text-[#3569a6]">
                        {item.year}
                      </span>
                      <h3 className="mt-3 text-base font-bold text-[#10243d] transition hover:text-[#0d2038]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#64758a] sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}