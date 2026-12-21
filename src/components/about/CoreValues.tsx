import { aboutData, type CoreValueItem } from "../../data/about";
import { ScrollReveal } from "./ScrollReveal";

type CoreValuesData = typeof aboutData.coreValues;

type CoreValuesProps = {
  data?: unknown;
};

function ValueIcon({ icon }: { icon?: string }) {
  if (icon === "bulb") {
    return (
      <svg className="h-5 w-5 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2h6c0-.8.3-1.5 1-2A7 7 0 0 0 12 2Z" />
      </svg>
    );
  }
  if (icon === "heart") {
    return (
      <svg className="h-5 w-5 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    );
  }
  if (icon === "shield") {
    return (
      <svg className="h-5 w-5 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function normalizeCoreValues(input: unknown): CoreValuesData {
  const fallback = aboutData.coreValues;

  if (Array.isArray(input)) {
    const items = input.map((item, index) => {
      const base = fallback.items[index] ?? fallback.items[0];
      const record =
        typeof item === "object" && item !== null
          ? (item as Partial<CoreValueItem> & { _id?: string })
          : {};

      const icon: CoreValueItem["icon"] =
        record.icon === "bulb" ||
        record.icon === "heart" ||
        record.icon === "shield" ||
        record.icon === "users"
          ? record.icon
          : base?.icon ?? "bulb";

      return {
        id:
          typeof record.id === "string" && record.id
            ? record.id
            : record._id ?? base?.id ?? `value-${index}`,
        icon,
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
      ? (input as Partial<CoreValuesData> & { items?: unknown[] })
      : {};

  const rawItems = Array.isArray(record.items) ? record.items : fallback.items;
  const items = rawItems.map((item, index) => {
    const base = fallback.items[index] ?? fallback.items[0];
    const itemRecord =
      typeof item === "object" && item !== null
        ? (item as Partial<CoreValueItem> & { _id?: string })
        : {};

    const icon: CoreValueItem["icon"] =
      itemRecord.icon === "bulb" ||
      itemRecord.icon === "heart" ||
      itemRecord.icon === "shield" ||
      itemRecord.icon === "users"
        ? itemRecord.icon
        : base?.icon ?? "bulb";

    return {
      id:
        typeof itemRecord.id === "string" && itemRecord.id
          ? itemRecord.id
          : itemRecord._id ?? base?.id ?? `value-${index}`,
      icon,
      title: typeof itemRecord.title === "string" ? itemRecord.title : base?.title ?? "",
      description:
        typeof itemRecord.description === "string"
          ? itemRecord.description
          : base?.description ?? "",
    };
  });

  return {
    badge: typeof record.badge === "string" ? record.badge : fallback.badge,
    title: typeof record.title === "string" ? record.title : fallback.title,
    subtitle: typeof record.subtitle === "string" ? record.subtitle : fallback.subtitle,
    items: items.length > 0 ? items : fallback.items,
  };
}

export function CoreValues({ data }: CoreValuesProps) {
  const coreValues = normalizeCoreValues(data);

  return (
    <section className="relative border-b border-[#a9c4e3]/40 bg-[#f7f8fb] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/60 bg-[#ffffff] px-4 py-1 text-xs font-semibold tracking-wider text-[#3569a6] uppercase shadow-[0_2px_8px_rgba(16,36,61,0.04)]">
            <span className="text-[#4778ae]">✦</span>
            <span>{coreValues.badge}</span>
          </span>
          <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[#10243d] sm:text-4xl">
            {coreValues.title}
          </h2>
          <p className="mt-3 text-sm text-[#64758a] sm:text-base">
            {coreValues.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {coreValues.items.map((item, index) => (
            <ScrollReveal key={item.id} variant="up" delayMs={index * 100}>
              <div className="group h-full rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-6 text-center shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition duration-300 hover:-translate-y-1.5 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)]">
                <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#a9c4e3]/65 bg-[#eef4fc] transition group-hover:scale-105 group-hover:border-[#3569a6] group-hover:bg-[#e3effc]">
                  <ValueIcon icon={item.icon} />
                </div>
                <h3 className="text-base font-bold text-[#10243d] transition group-hover:text-[#0d2038]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#64758a] sm:text-sm">
                  {item.description}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}