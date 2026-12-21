import { aboutData } from "../../data/about";
import { AboutImage } from "./AboutImage";

type CompanyOverviewData = typeof aboutData.overview;

type CompanyOverviewProps = {
  data?: Partial<CompanyOverviewData> | null;
};

export function CompanyOverview({ data }: CompanyOverviewProps) {
  const fallback = aboutData.overview;
  const overview: CompanyOverviewData = {
    ...fallback,
    ...(data ?? {}),
  };

  return (
    <div className="flex h-full flex-col justify-between space-y-6">
      <div className="space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/60 bg-[#ffffff] px-4 py-1 text-[11px] font-semibold tracking-[0.18em] text-[#3569a6] uppercase shadow-[0_2px_8px_rgba(16,36,61,0.04)]">
          <span className="text-[#4778ae]">✳</span>
          <span>{overview.badge}</span>
        </span>

        <h2 className="font-[family-name:var(--font-heading)] text-3xl font-bold tracking-tight text-[#10243d] sm:text-4xl">
          {overview.title}
        </h2>

        <p className="text-sm leading-relaxed text-[#64758a] sm:text-base">
          {overview.description}
        </p>
      </div>

      <AboutImage
        src={overview.image || fallback.image}
        alt="Syntbit Technology workspace"
        variant="curved"
      />
    </div>
  );
}