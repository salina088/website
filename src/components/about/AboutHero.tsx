import { aboutData } from "../../data/about";
import { AboutImage } from "./AboutImage";

export function AboutHero() {
  const { hero } = aboutData;

  return (
    <section className="relative overflow-hidden pt-14 pb-12 sm:pt-20 sm:pb-16">
      <div className="pointer-events-none absolute top-10 left-1/4 h-72 w-72 rounded-full bg-violet-700/20 blur-3xl" />
      <div className="pointer-events-none absolute right-10 bottom-10 h-80 w-80 rounded-full bg-indigo-600/20 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <span className="inline-block rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-violet-300 uppercase">
            {hero.badge}
          </span>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.4rem] leading-[1.1]">
            {hero.lineOne} <br />
            {hero.lineTwo}{" "}
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              {hero.highlightLine}
            </span>{" "}
            <br />
            {hero.lineFour}
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {hero.description}
          </p>
        </div>

        <div className="lg:col-span-6">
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