"use client";

import { useEffect, useRef, useState } from "react";
import { aboutData } from "../../data/about";

export function KeyMilestones() {
  const milestones = aboutData.milestones ?? {
    badge: "Our Journey",
    title: "Key Milestones",
    subtitle: "A timeline of our growth and achievements",
    items: [
      {
        id: "company-founded",
        year: "2024",
        title: "Company Founded",
        description:
          "Synthbit was established with a vision to transform digital experiences.",
      },
      {
        id: "first-major-client",
        year: "2025",
        title: "First Major Client",
        description:
          "Secured partnership with Fortune 500 company for digital transformation.",
      },
      {
        id: "global-expansion",
        year: "2025",
        title: "Global Expansion",
        description:
          "Opened offices in Europe and Asia to serve international clients.",
      },
      {
        id: "industry-recognition",
        year: "2025",
        title: "Industry Recognition",
        description:
          "Named 'Best Software Development Company' by Tech Weekly.",
      },
    ],
  };

  const [visibleIds, setVisibleIds] = useState<Record<string, boolean>>({});
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-id");
            if (id) {
              setVisibleIds((prev) => ({ ...prev, [id]: true }));
            }
          }
        });
      },
      { threshold: 0.2 }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/15 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-xs font-semibold tracking-wider text-violet-300">
            {milestones.badge}
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {milestones.title}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            {milestones.subtitle}
          </p>
        </div>

        <div className="relative mt-14">
          <div className="absolute top-0 bottom-0 left-4 w-px bg-gradient-to-b from-transparent via-violet-500/50 to-transparent md:left-1/2 md:-translate-x-1/2" />

          <div className="space-y-10">
            {milestones.items.map((item, index) => {
              const isEven = index % 2 === 0;
              const isVisible = !!visibleIds[item.id];

              return (
                <div
                  key={item.id}
                  data-id={item.id}
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  style={{ transitionDelay: `${index * 120}ms` }}
                  className={`relative flex flex-col md:flex-row md:items-center ${
                    isEven ? "md:justify-start" : "md:justify-end"
                  } transition-all duration-700 ease-out ${
                    isVisible
                      ? "translate-y-0 opacity-100"
                      : "translate-y-8 opacity-0"
                  }`}
                >
                  <div className="absolute top-6 left-4 z-20 flex h-4 w-4 -translate-x-1/2 items-center justify-center md:top-1/2 md:left-1/2 md:-translate-y-1/2">
                    <span
                      className={`absolute h-6 w-6 rounded-full bg-violet-500/30 ${
                        isVisible ? "animate-ping" : "opacity-0"
                      }`}
                      style={{ animationDuration: "2.8s" }}
                    />
                    <span className="relative h-3 w-3 rounded-full border-2 border-violet-300 bg-[#070812] shadow-[0_0_12px_rgba(167,139,250,0.9)]" />
                  </div>

                  <div
                    className={`ml-11 md:ml-0 md:w-[45%] ${
                      isEven ? "md:pr-4 md:text-right" : "md:pl-4 md:text-left"
                    }`}
                  >
                    <div className="group rounded-2xl border border-violet-500/25 bg-gradient-to-b from-[#16132d] to-[#0d0e1d] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition duration-300 hover:-translate-y-1 hover:border-violet-400/55 hover:shadow-[0_12px_35px_rgba(124,58,237,0.22)]">
                      <span className="inline-block rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-0.5 text-xs font-bold tracking-wider text-violet-300 transition group-hover:border-violet-300/60 group-hover:text-white">
                        {item.year}
                      </span>

                      <h3 className="mt-3 text-lg font-bold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}