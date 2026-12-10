import { aboutData, type CoreValueItem } from "../../data/about";

function ValueIcon({ icon }: { icon: CoreValueItem["icon"] }) {
  switch (icon) {
    case "bulb":
      return (
        <svg className="h-6 w-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.5 1 1.2 1 2h6c0-.8.3-1.5 1-2A7 7 0 0 0 12 2Z" />
        </svg>
      );
    case "heart":
      return (
        <svg className="h-6 w-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 21s-7-4.35-9.33-8.36C.8 9.43 2.7 5.5 6.3 5.06A5.2 5.2 0 0 1 12 7.8a5.2 5.2 0 0 1 5.7-2.74c3.6.44 5.5 4.37 3.63 7.58C19 16.65 12 21 12 21Z" />
        </svg>
      );
    case "shield":
      return (
        <svg className="h-6 w-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        </svg>
      );
    case "users":
      return (
        <svg className="h-6 w-6 text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
  }
}

export function CoreValues() {
  const { coreValues } = aboutData;

  return (
    <section className="relative py-16 sm:py-24">
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-80 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/15 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-xs font-semibold tracking-wider text-violet-300">
            {coreValues.badge}
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {coreValues.title}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
            {coreValues.subtitle}
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {coreValues.items.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col items-center rounded-2xl border border-violet-500/25 bg-gradient-to-b from-[#16132d] to-[#0d0e1d] px-6 py-9 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition duration-300 hover:-translate-y-1 hover:border-violet-400/55 hover:shadow-[0_12px_35px_rgba(124,58,237,0.2)]"
            >
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/25 bg-violet-500/15 transition group-hover:border-violet-400/50 group-hover:bg-violet-500/20">
                <ValueIcon icon={item.icon} />
              </div>

              <h3 className="text-lg font-bold text-white">{item.title}</h3>

              <p className="mt-3 text-xs leading-relaxed text-slate-400 sm:text-sm">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}