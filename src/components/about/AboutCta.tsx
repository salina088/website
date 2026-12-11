import Link from "next/link";
import { aboutData } from "../../data/about";

export function AboutCta() {
  const cta = aboutData.cta ?? {
    badge: "READY TO BUILD?",
    title: "Let's Transform Your Digital Presence Together.",
    description:
      "Partner with Syntbit Technology Pvt. Ltd. for custom software, AI integration, and scalable digital solutions tailored to your goals.",
    primaryButton: { label: "Start a Project →", href: "/contact" },
    secondaryButton: { label: "Explore Services", href: "/services" },
  };

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="relative z-10 mx-auto max-w-5xl px-6">
        <div className="relative overflow-hidden rounded-3xl border border-violet-400/30 bg-gradient-to-br from-[#191436] via-[#110f26] to-[#0b0c18] px-6 py-12 text-center shadow-[0_0_50px_rgba(124,58,237,0.2)] sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-80 -translate-x-1/2 rounded-full bg-violet-600/25 blur-3xl" />

          <span className="relative z-10 inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-xs font-semibold tracking-wider text-violet-300">
            {cta.badge}
          </span>

          <h2 className="relative z-10 mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {cta.title}
          </h2>

          <p className="relative z-10 mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {cta.description}
          </p>

          <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={cta.primaryButton.href}
              className="rounded-lg bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_25px_rgba(139,92,246,0.5)] transition hover:brightness-110"
            >
              {cta.primaryButton.label}
            </Link>

            <Link
              href={cta.secondaryButton.href}
              className="rounded-lg border border-violet-400/30 bg-[#121629]/80 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-violet-400/70 hover:text-white"
            >
              {cta.secondaryButton.label}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}