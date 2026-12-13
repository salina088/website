import { aboutData, type AboutFeatureItem } from "../../data/about";
import { ScrollReveal } from "./ScrollReveal";

function FeatureIcon({ icon }: { icon: AboutFeatureItem["icon"] }) {
  if (icon === "bulb") {
    return (
      <svg className="h-4 w-4 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2h6c0-.8.3-1.5 1-2A7 7 0 0 0 12 2Z" />
      </svg>
    );
  }
  if (icon === "user") {
    return (
      <svg className="h-4 w-4 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4 text-[#3569a6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
  );
}

export function AboutFeatures() {
  return (
    <section className="relative bg-[#f7f8fb] py-6 sm:py-10">
      <div className="mx-auto grid max-w-6xl gap-5 px-6 md:grid-cols-3">
        {aboutData.features.map((item, index) => (
          <ScrollReveal key={item.id} variant="up" delayMs={index * 110}>
            <div className="group h-full rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-6 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition duration-300 hover:-translate-y-1.5 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)]">
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-[#a9c4e3]/65 bg-[#eef4fc] transition duration-300 group-hover:scale-105 group-hover:border-[#3569a6] group-hover:bg-[#e3effc]">
                <FeatureIcon icon={item.icon} />
              </div>
              <h2 className="text-base font-bold text-[#10243d] sm:text-lg">
                {item.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#64758a] sm:text-sm">
                {item.description}
              </p>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}