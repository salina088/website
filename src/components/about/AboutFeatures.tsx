import { aboutData, type AboutFeatureItem } from "../../data/about";

function FeatureIcon({ icon }: { icon: AboutFeatureItem["icon"] }) {
  if (icon === "bulb") {
    return (
      <svg className="h-4 w-4 text-violet-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2h6c0-.8.3-1.5 1-2A7 7 0 0 0 12 2Z" />
      </svg>
    );
  }
  if (icon === "user") {
    return (
      <svg className="h-4 w-4 text-violet-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 text-violet-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

export function AboutFeatures() {
  return (
    <section className="py-6 sm:py-10">
      <div className="mx-auto grid max-w-6xl gap-5 px-6 md:grid-cols-3">
        {aboutData.features.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-violet-500/25 bg-gradient-to-b from-[#16132d] to-[#0d0e1d] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:border-violet-400/50"
          >
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15">
              <FeatureIcon icon={item.icon} />
            </div>
            <h2 className="text-base font-bold text-white">{item.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}