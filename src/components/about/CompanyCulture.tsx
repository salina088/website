import { aboutData } from "../../data/about";

export function CompanyCulture() {
  const culture = aboutData.culture ?? {
    badge: "Our Culture",
    titleStart: "Crafted by",
    titleHighlight: "Builders",
    titleEnd: ", Built for What Comes Next",
    description:
      "At Syntbit, great software starts with an environment where builders feel trusted, inspired, and challenged. We blend deep engineering discipline with open collaboration to turn ambitious ideas into lasting digital products.",
    highlights: [
      { id: "excellence", emoji: "🏆", label: "Excellence in everything we do" },
      { id: "collaboration", emoji: "🤝", label: "Collaborative & supportive environment" },
      { id: "learning", emoji: "📚", label: "Continuous learning & growth" },
      { id: "mindset", emoji: "💡", label: "Innovation-driven mindset" },
    ],
    images: {
      tall: {
        src: "/images/about/engineer.jpg",
        alt: "Syntbit engineers collaborating around laptops",
      },
      topRight: {
        src: "/images/about/product.jpg",
        alt: "Interactive product design and code review",
      },
      bottomRight: {
        src: "/images/about/dashboard.jpg",
        alt: "Real-time analytics and cloud architecture",
      },
    },
  };

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      {/* Ambient Violet & Orchid Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/4 h-80 w-80 -translate-y-1/2 rounded-full bg-violet-600/15 blur-3xl" />
      <div className="pointer-events-none absolute right-10 bottom-10 h-72 w-72 rounded-full bg-fuchsia-600/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
        {/* Left Side: 3-Picture Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
          {/* Picture 1: Tall Featured Card */}
          <div className="group relative min-h-[280px] overflow-hidden rounded-2xl border border-violet-500/30 bg-[#121024] shadow-[0_14px_35px_rgba(0,0,0,0.5)] transition duration-300 hover:border-violet-400/65 sm:min-h-[380px]">
            <img
              src={culture.images.tall.src}
              alt={culture.images.tall.alt}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070812]/65 via-transparent to-violet-950/15" />
          </div>

          {/* Pictures 2 & 3: Two Stacked Cards */}
          <div className="grid grid-rows-2 gap-4">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-violet-500/30 bg-[#121024] shadow-[0_14px_35px_rgba(0,0,0,0.5)] transition duration-300 hover:border-violet-400/65 sm:aspect-auto">
              <img
                src={culture.images.topRight.src}
                alt={culture.images.topRight.alt}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070812]/60 via-transparent to-transparent" />
            </div>

            <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-violet-500/30 bg-[#121024] shadow-[0_14px_35px_rgba(0,0,0,0.5)] transition duration-300 hover:border-violet-400/65 sm:aspect-auto">
              <img
                src={culture.images.bottomRight.src}
                alt={culture.images.bottomRight.alt}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070812]/60 via-transparent to-transparent" />
            </div>
          </div>
        </div>

        {/* Right Side: Written Text & Culture Highlights */}
        <div className="lg:col-span-6">
          <span className="inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1 text-xs font-semibold tracking-wider text-violet-300">
            {culture.badge}
          </span>

          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-tight">
            {culture.titleStart}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-purple-300 bg-clip-text text-transparent">
              {culture.titleHighlight}
            </span>
            {culture.titleEnd}
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
            {culture.description}
          </p>

          <ul className="mt-7 space-y-3">
            {culture.highlights.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3.5 rounded-xl border border-violet-500/20 bg-gradient-to-r from-[#16132d]/90 to-[#0d0e1d]/90 px-4 py-3 text-sm font-medium text-slate-200 transition duration-300 hover:translate-x-1 hover:border-violet-400/55 hover:shadow-[0_0_22px_rgba(139,92,246,0.2)]"
              >
                {/* Violet Check Icon */}
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-violet-400/40 bg-violet-500/15 text-violet-300">
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                  >
                    <path
                      d="M4.5 10.5l3.5 3.5 7.5-8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <span className="text-base">{item.emoji}</span>
                <span>{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}