import { ScrollReveal } from "../about/ScrollReveal";
import type { CareersProcessStep } from "../../lib/careerscontent";

const HIRING_STEPS = [
  {
    step: "01",
    title: "Application & Portfolio Review",
    duration: "2–3 Days",
    description:
      "Share your resume, GitHub, or portfolio. Our team reviews your past projects and practical skills carefully.",
  },
  {
    step: "02",
    title: "Introductory Conversation",
    duration: "25 Mins",
    description:
      "A relaxed chat to learn about your background, career goals, and answer your questions about SynthBit.",
  },
  {
    step: "03",
    title: "Practical Task & Tech Chat",
    duration: "1–2 Days",
    description:
      "Complete a focused, real-world mini assignment and walk us through your decisions with our engineers.",
  },
  {
    step: "04",
    title: "Final Offer & Onboarding",
    duration: "Same Week",
    description:
      "Receive clear feedback, a transparent offer, and a structured onboarding plan for your first week.",
  },
];

export function HiringProcess({ steps }: { steps: CareersProcessStep[] }) {
  return (
    <section
      id="hiring-process"
      className="relative overflow-hidden border-b border-[#a9c4e3]/40 bg-gradient-to-b from-[#ffffff] via-[#f7f8fb] to-[#eef4fc]/60 py-16 sm:py-24"
    >
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#83a9d7]/20 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <ScrollReveal variant="up" delayMs={60}>
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/55 bg-[#eef4fc] px-3.5 py-1 font-mono text-xs font-semibold tracking-[0.2em] text-[#537ca9] uppercase">
              <span className="text-[#3569a6]">✳</span>
              <span>HOW WE HIRE</span>
            </span>

            <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#10243d] sm:text-4xl">
              Simple,{" "}
              <span className="font-serif italic font-semibold text-[#3569a6]">
                Transparent
              </span>{" "}
              <span className="text-[#0d2038]">Hiring Process</span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#64758a] sm:text-base">
              We respect your time and keep every stage clear, practical, and
              conversational.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, index) => {
            const duration = HIRING_STEPS.find(
              (defaultStep) => defaultStep.step === item.step
            )?.duration;

            return (
            <ScrollReveal
              key={item.id}
              variant="up"
              delayMs={100 + index * 90}
            >
              <article className="group flex h-full flex-col justify-between rounded-2xl border border-[#83a9d7]/45 bg-[#ffffff] p-6 shadow-[0_12px_32px_rgba(16,36,61,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3569a6]/65 hover:shadow-[0_18px_40px_rgba(16,36,61,0.11)]">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10243d] font-mono text-xs font-extrabold text-[#ffffff] transition-colors group-hover:bg-[#0d2038]">
                      {item.step}
                    </span>
                    {duration && (
                      <span className="rounded-full border border-[#83a9d7]/55 bg-[#eef4fc] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#3569a6]">
                        {duration}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-5 font-[family-name:var(--font-heading)] text-lg font-bold text-[#10243d]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-[#64758a] sm:text-sm">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#dce5f1] pt-3 font-mono text-[11px] font-semibold tracking-wider text-[#537ca9] uppercase">
                  Stage {item.step}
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