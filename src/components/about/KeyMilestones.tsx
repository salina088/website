import { aboutData } from "../../data/about";
import { ScrollReveal } from "./ScrollReveal";

export function KeyMilestones() {
  const { milestones } = aboutData;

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