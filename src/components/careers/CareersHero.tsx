import {
  ArrowRight,
  Code2,
  Compass,
  MapPin,
  Sparkles,
  Users,
} from "lucide-react";
import { ScrollReveal } from "../about/ScrollReveal";

const HERO_STATS = [
  { value: "100%", label: "Mentorship & Growth Focus" },
  { value: "Hybrid", label: "Butwal & Flexible Workflows" },
  { value: "Real", label: "Production Client Projects" },
];

const ROLE_SNAPSHOTS = [
  {
    code: "01",
    role: "Frontend Developer",
    stack: "React · Next.js · TypeScript",
    mode: "Butwal / Hybrid",
    href: "#open-positions",
  },
  {
    code: "02",
    role: "Full-Stack Developer",
    stack: "Next.js · Node.js · MongoDB",
    mode: "Butwal / Hybrid",
    href: "#open-positions",
  },
  {
    code: "03",
    role: "UI/UX & Brand Designer",
    stack: "Design Systems · Figma · Editorial",
    mode: "Butwal / Hybrid",
    href: "#open-positions",
  },
];

export function CareersHero() {
  return (
    <section className="relative overflow-hidden border-b border-[#a9c4e3]/45 bg-gradient-to-br from-[#eef4fc] via-[#f7f8fb] to-[#ffffff] pt-14 pb-16 sm:pt-20 sm:pb-24">
      {/* Ambient Ice-Blue & Sky Glows */}
      <div className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full bg-[#83a9d7]/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-12 h-80 w-80 rounded-full bg-[#a9c4e3]/30 blur-3xl" />

      {/* Subtle Editorial Grid Texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(131, 169, 215, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(131, 169, 215, 0.16) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline & Actions */}
          <div className="lg:col-span-7">
            <ScrollReveal variant="up" delayMs={40}>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#83a9d7]/60 bg-[#ffffff]/90 px-4 py-1.5 shadow-[0_6px_20px_rgba(16,36,61,0.05)] backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-[#3569a6]" />
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#537ca9] uppercase">
                  CAREERS AT SYNTHBIT
                </span>
              </div>
            </ScrollReveal>

            <ScrollReveal variant="up" delayMs={110}>
              <h1 className="mt-5 font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-[1.08] tracking-tight text-[#10243d] sm:text-5xl lg:text-[3.35rem]">
                Build Meaningful Software{" "}
                <span className="relative inline-block font-serif italic font-semibold text-[#3569a6]">
                  With Our Team
                  <span
                    aria-hidden="true"
                    className="absolute right-0 -bottom-1 left-0 h-2 rounded-full bg-[#83a9d7]/35"
                  />
                </span>
              </h1>
            </ScrollReveal>

            <ScrollReveal variant="up" delayMs={180}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#64758a] sm:text-lg">
                Join engineers, designers, and problem-solvers in Butwal
                building modern web platforms, cloud systems, and data-driven
                products.
              </p>
            </ScrollReveal>

            {/* Primary CTA */}
            <ScrollReveal variant="up" delayMs={240}>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <a
                  href="#open-positions"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-[#10243d] px-6 py-3.5 text-sm font-semibold text-[#ffffff] shadow-[0_12px_26px_rgba(16,36,61,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0d2038] hover:shadow-[0_16px_32px_rgba(16,36,61,0.24)]"
                >
                  <span>View Open Roles</span>
                  <ArrowRight className="h-4 w-4 text-[#a9c4e3]" />
                </a>
              </div>
            </ScrollReveal>

            {/* Editorial Metrics Strip */}
            <ScrollReveal variant="up" delayMs={300}>
              <div className="mt-10 grid grid-cols-1 gap-3.5 border-t border-[#a9c4e3]/55 pt-6 sm:grid-cols-3">
                {HERO_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[#83a9d7]/40 bg-[#ffffff]/85 px-4 py-3 shadow-[0_6px_18px_rgba(16,36,61,0.04)]"
                  >
                    <div className="font-[family-name:var(--font-heading)] text-xl font-extrabold text-[#10243d] sm:text-2xl">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-[#64758a]">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Layered Editorial Studio Card */}
          <div className="lg:col-span-5">
            <ScrollReveal variant="right" delayMs={160}>
              <div className="relative rounded-3xl border border-[#83a9d7]/60 bg-[#ffffff] p-5 shadow-[0_24px_60px_rgba(16,36,61,0.1)] sm:p-6">
                {/* Top Studio Badge Bar */}
                <div className="flex items-center justify-between gap-2 border-b border-[#dce5f1] pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eef4fc] text-[#3569a6]">
                      <Compass className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#537ca9] uppercase">
                        STUDIO SNAPSHOT
                      </p>
                      <p className="text-sm font-bold text-[#10243d]">
                        Craft · Clarity · Mentorship
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#eef4fc] px-3 py-1 font-mono text-[11px] font-semibold text-[#3569a6]">
                    <MapPin className="h-3 w-3" />
                    <span>Butwal</span>
                  </span>
                </div>

                {/* Featured Role Previews */}
                <div className="mt-4 space-y-2.5">
                  {ROLE_SNAPSHOTS.map((item) => (
                    <a
                      key={item.code}
                      href={item.href}
                      className="group flex items-center justify-between gap-3 rounded-2xl border border-[#dce5f1] bg-[#f7f8fb] p-3.5 transition-all duration-200 hover:border-[#3569a6]/65 hover:bg-[#eef4fc]/80"
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#10243d] font-mono text-[11px] font-bold text-[#ffffff] transition-colors group-hover:bg-[#3569a6]">
                          {item.code}
                        </span>
                        <div>
                          <h2 className="text-sm font-bold text-[#10243d] group-hover:text-[#3569a6]">
                            {item.role}
                          </h2>
                          <p className="mt-0.5 text-xs text-[#64758a]">
                            {item.stack}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#83a9d7]/50 bg-[#ffffff] px-2.5 py-1 text-[11px] font-medium text-[#4778ae]">
                        {item.mode}
                      </span>
                    </a>
                  ))}
                </div>

                {/* Bottom Team Note */}
                <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#a9c4e3]/60 bg-gradient-to-r from-[#eef4fc] to-[#f7f8fb] px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <Users className="h-4 w-4 shrink-0 text-[#3569a6]" />
                    <span className="text-xs font-medium text-[#10243d]">
                      Code reviews, pair debugging &amp; direct team feedback
                    </span>
                  </div>
                  <Code2 className="h-4 w-4 shrink-0 text-[#4778ae]" />
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}