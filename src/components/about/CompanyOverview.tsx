import { aboutData } from "../../data/about";
import { AboutImage } from "./AboutImage";

export function CompanyOverview() {
  const { overview } = aboutData;

  return (
    <div className="space-y-6">
      <span className="inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-violet-300 uppercase">
        {overview.badge}
      </span>

      <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl leading-tight">
        {overview.title}
      </h2>

      <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
        {overview.description}
      </p>

      <div className="pt-2">
        <AboutImage
          src="/images/about/Workspace.jpg"
          alt="Syntbit Technology Pvt. Ltd. engineering workspace"
          variant="curved"
        />
      </div>
    </div>
  );
}