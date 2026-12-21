"use client";

import { useEffect, useState } from "react";
import { aboutData } from "../../data/about";
import { AboutImage } from "./AboutImage";

type AboutHeroData = typeof aboutData.hero;

type AboutHeroProps = {
  data?: Partial<AboutHeroData> | null;
};

export function AboutHero({ data }: AboutHeroProps) {
  const fallback = aboutData.hero;
  const hero: AboutHeroData = {
    ...fallback,
    ...(data ?? {}),
  };

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(timer);
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-[#a9c4e3]/45 bg-gradient-to-b from-[#eef4fc] via-[#f7f8fb] to-[#ffffff] pt-14 pb-12 text-[#10243d] sm:pt-20 sm:pb-16">
      <div className="pointer-events-none absolute top-10 left-1/4 h-72 w-72 animate-float-glow rounded-full bg-[#83a9d7]/20 blur-3xl" />
      <div className="pointer-events-none absolute right-10 bottom-10 h-80 w-80 animate-float-glow rounded-full bg-[#4778ae]/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <div
            style={{ transitionDelay: "60ms" }}
            className={`transform-gpu transition-all duration-700 ease-out ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#83a9d7]/60 bg-[#ffffff] px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#3569a6] uppercase shadow-[0_4px_14px_rgba(16,36,61,0.05)]">
              <span className="text-[#4778ae]">✳</span>
              <span>{hero.badge}</span>
            </span>
          </div>

          <h1
            style={{ transitionDelay: "160ms" }}
            className={`transform-gpu font-[family-name:var(--font-heading)] text-4xl leading-[1.1] font-bold tracking-tight text-[#10243d] transition-all duration-700 ease-out sm:text-5xl lg:text-[3.4rem] ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            {hero.lineOne} <br />
            <span className="text-[#0d2038]">{hero.lineTwo}</span>{" "}
            <span className="font-serif italic font-semibold text-[#3569a6]">
              {hero.highlightLine}
            </span>{" "}
            <br />
            <span className="text-[#0d2038]">{hero.lineFour}</span>
          </h1>

          <p
            style={{ transitionDelay: "260ms" }}
            className={`max-w-xl transform-gpu text-sm leading-relaxed text-[#64758a] transition-all duration-700 ease-out sm:text-base ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            {hero.description}
          </p>
        </div>

        <div
          style={{ transitionDelay: "220ms" }}
          className={`transform-gpu transition-all duration-700 ease-out lg:col-span-6 ${
            mounted ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
          }`}
        >
          <AboutImage
            src="/images/about/Collaborate.jpg"
            alt="Syntbit Technology Pvt. Ltd. engineers collaborating"
            variant="stepped"
          />
        </div>
      </div>
    </section>
  );
}