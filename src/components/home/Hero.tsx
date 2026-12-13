import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F7FBFE] to-[#EBF3F9] pt-20 pb-28 sm:pt-28 sm:pb-36">
      {/* Lighter, Airier Stone Blue Radial Glows */}
      <div className="pointer-events-none absolute top-6 left-1/2 h-[440px] w-[820px] -translate-x-1/2 rounded-full bg-[#639CC5]/20 blur-[150px]" />
      <div className="pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-[#639CC5]/15 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-6 text-center">
        {/* Eyebrow Pill */}
        <div className="animate-float-slow inline-flex items-center gap-2.5 rounded-full border border-[#639CC5]/50 bg-white px-5 py-2 text-xs font-extrabold tracking-[0.22em] text-[#03203D] uppercase shadow-[0_8px_26px_rgba(99,156,197,0.2)] sm:text-sm">
          <Sparkles className="h-4 w-4 text-[#639CC5]" />
          <span>Software &bull; Cloud &amp; DevOps &bull; Data &amp; Branding</span>
        </div>

        {/* Eye-Catching Display Headline */}
        <h1 className="mx-auto mt-8 max-w-5xl font-[family-name:var(--font-heading)] text-5xl leading-[1.02] font-black tracking-[-0.035em] text-[#03203D] sm:text-7xl lg:text-[5.75rem]">
          Custom Software{' '}
          <span className="relative mt-2 inline-block bg-gradient-to-r from-[#03203D] via-[#266391] to-[#639CC5] bg-clip-text italic text-transparent">
            Engineered To Scale
            <span
              aria-hidden="true"
              className="mx-auto mt-2 block h-1.5 w-3/4 rounded-full bg-gradient-to-r from-[#03203D]/30 via-[#639CC5] to-transparent"
            />
          </span>
        </h1>

        {/* Eye-Catching Subheadline */}
        <p className="mx-auto mt-7 max-w-3xl text-lg leading-relaxed font-medium text-[#03203D]/75 sm:text-xl lg:text-2xl">
          SynthBit builds dependable business applications, resilient cloud
          infrastructure, and clear visual identities tailored for ambitious
          teams.
        </p>

        {/* CTA Buttons */}
        <div className="mt-11 flex flex-wrap items-center justify-center gap-4 sm:gap-5">
          <Link
            href="/services"
            className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#03203D] via-[#1C4973] to-[#639CC5] px-8 py-4 text-base font-extrabold text-white shadow-[0_12px_32px_rgba(3,32,61,0.26)] transition-all duration-300 hover:scale-[1.04] hover:brightness-110"
          >
            <span>Explore Our Services</span>
            <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>

          <Link
            href="/about"
            className="inline-flex items-center justify-center rounded-full border border-[#639CC5]/55 bg-white px-8 py-4 text-base font-bold text-[#03203D] shadow-[0_6px_20px_rgba(99,156,197,0.14)] transition-all duration-300 hover:border-[#03203D] hover:bg-[#EBF3F9]"
          >
            Discover SynthBit
          </Link>
        </div>
      </div>
    </section>
  );
}