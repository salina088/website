import Link from 'next/link';
import { ArrowRight, Play, Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-14 pb-20 lg:pt-20 lg:pb-28">
      {/* Ambient Purple Background Glows */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-purple-700/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 right-10 h-[420px] w-[420px] rounded-full bg-violet-600/25 blur-[130px]" />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        {/* Left Content (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-950/40 px-4 py-1.5 text-xs font-semibold tracking-wider text-purple-200 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            Revolutionizing Enterprise IT & AI Systems
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
            ENGINEERING THE{' '}
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
              NEXT ERA OF DIGITAL
            </span>{' '}
            INTELLIGENCE
          </h1>

          {/* Subtitle */}
          <p className="max-w-xl text-base leading-relaxed text-gray-400 sm:text-lg">
            We architect ultra-scalable cloud infrastructure, custom enterprise
            software, and bulletproof cybersecurity systems for global
            innovators.
          </p>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-6 border-y border-white/10 py-5 max-w-lg">
            <div>
              <div className="text-2xl font-bold text-purple-400 sm:text-3xl">99.99%</div>
              <div className="mt-1 text-xs text-gray-400">Uptime SLA</div>
            </div>
            <div className="border-l border-white/10 pl-6">
              <div className="text-2xl font-bold text-purple-400 sm:text-3xl">250+</div>
              <div className="mt-1 text-xs text-gray-400">Tech Experts</div>
            </div>
            <div className="border-l border-white/10 pl-6">
              <div className="text-2xl font-bold text-purple-400 sm:text-3xl">10x</div>
              <div className="mt-1 text-xs text-gray-400">Deployment Speed</div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-purple-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(139,92,246,0.55)] transition-all hover:shadow-[0_0_35px_rgba(139,92,246,0.85)] hover:brightness-110"
            >
              Launch Your Project
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/training"
              className="inline-flex items-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-gray-200 transition-colors hover:border-purple-400/50 hover:bg-purple-950/40 hover:text-white"
            >
              Watch Platform Demo
              <Play className="h-4 w-4 text-purple-400" />
            </Link>
          </div>
        </div>

        {/* Right Hero Image (5 columns) */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative flex items-center justify-center">
            {/* Soft Purple Aura Behind Image */}
            <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-violet-600/30 via-purple-500/20 to-fuchsia-500/20 blur-2xl" />
            <img
              src="/hero.png"
              alt="Digital Intelligence 3D Architecture"
              className="relative z-10 w-full max-w-[460px] object-contain drop-shadow-[0_0_35px_rgba(139,92,246,0.45)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}