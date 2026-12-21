import {
  Code2,
  GraduationCap,
  HeartHandshake,
  Layers,
} from "lucide-react";
import { ScrollReveal } from "../about/ScrollReveal";
import type { CareersCultureItem } from "../../lib/careerscontent";

const CULTURE_ICONS = [Code2, GraduationCap, Layers, HeartHandshake];

export function WhyJoinUs({ items }: { items: CareersCultureItem[] }) {
  return (
    <section
      id="why-join-us"
      className="relative overflow-hidden border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#ffffff] via-[#f7f8fb] to-[#eef4fc]/55 py-16 sm:py-24"
    >
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-[#83a9d7]/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <ScrollReveal variant="up" delayMs={60}>
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/55 bg-[#eef4fc] px-3.5 py-1 font-mono text-xs font-semibold tracking-[0.2em] text-[#537ca9] uppercase">
              <span className="text-[#3569a6]">✳</span>
              <span>LIFE &amp; CULTURE</span>
            </span>

            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#10243d] sm:text-4xl">
              Why Grow Your{" "}
              <span className="font-serif italic font-semibold text-[#3569a6]">
                Career
              </span>{" "}
              <span className="text-[#0d2038]">With Us</span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#64758a] sm:text-base">
              We value clean engineering, continuous learning, and supportive
              collaboration over rigid bureaucracy.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {items.map((item, index) => {
            const Icon = CULTURE_ICONS[index % CULTURE_ICONS.length];
            return (
              <ScrollReveal
                key={item.id}
                variant="up"
                delayMs={90 + index * 90}
              >
                <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-6 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)]">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef4fc] text-[#3569a6] transition-colors group-hover:bg-[#10243d] group-hover:text-[#ffffff]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-bold tracking-widest text-[#537ca9]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h3 className="mt-5 font-[family-name:var(--font-heading)] text-lg font-bold text-[#10243d]">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-[#64758a]">
                      {item.description}
                    </p>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}