import Link from "next/link";
import { aboutData } from "../../data/about";

type AboutCtaData = typeof aboutData.cta;

type AboutCtaProps = {
  data?: Partial<AboutCtaData> & {
    primaryButton?: Partial<AboutCtaData["primaryButton"]>;
    secondaryButton?: Partial<AboutCtaData["secondaryButton"]>;
  };
};

function stripTrailingArrow(label: string): string {
  return label.replace(/\s*(?:->|→|⟶|➔)\s*$/u, "").trim();
}

export function AboutCta({ data }: AboutCtaProps) {
  const fallback = aboutData.cta;

  const cta = {
    ...fallback,
    ...(data ?? {}),
    primaryButton: {
      ...fallback.primaryButton,
      ...(data?.primaryButton ?? {}),
    },
    secondaryButton: {
      ...fallback.secondaryButton,
      ...(data?.secondaryButton ?? {}),
    },
  };

  const primaryLabel =
    stripTrailingArrow(cta.primaryButton.label) || "Start a Project";
  const primaryHref = "/start-project";

  return (
    <section className="bg-[#f7f8fb] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#83a9d7]/60 bg-gradient-to-br from-[#ffffff] via-[#eef4fc] to-[#e3effc] px-6 py-12 text-center shadow-[0_18px_45px_rgba(16,36,61,0.08)] sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -top-20 left-1/3 h-64 w-64 rounded-full bg-[#83a9d7]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 right-1/4 h-64 w-64 rounded-full bg-[#4778ae]/10 blur-3xl" />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/60 bg-[#ffffff] px-4 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#3569a6] uppercase shadow-[0_2px_8px_rgba(16,36,61,0.04)]">
              <span className="text-[#4778ae]">✦</span>
              <span>{cta.badge}</span>
            </span>

            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-bold tracking-tight text-[#10243d] sm:text-4xl">
              {cta.title}
            </h2>

            <p className="mt-3 text-xs leading-relaxed text-[#64758a] sm:text-base">
              {cta.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={primaryHref}
                scroll={true}
                className="rounded-xl bg-[#10243d] px-6 py-3 text-xs font-semibold text-[#ffffff] shadow-[0_10px_24px_rgba(16,36,61,0.18)] transition hover:-translate-y-0.5 hover:bg-[#0d2038] sm:text-sm"
              >
                {primaryLabel}
              </Link>
              <Link
                href={cta.secondaryButton.href}
                className="rounded-xl border border-[#83a9d7]/65 bg-[#ffffff] px-6 py-3 text-xs font-semibold text-[#10243d] shadow-[0_2px_8px_rgba(16,36,61,0.04)] transition hover:-translate-y-0.5 hover:border-[#3569a6] hover:bg-[#eef4fc] sm:text-sm"
              >
                {cta.secondaryButton.label}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}