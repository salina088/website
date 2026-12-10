'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const rotatingPhrases = [
  'Built Around Your Data',
  'Engineered To Scale',
  'Crafted For Reliability',
];

const headlineLineOne = 'Custom Software';

export default function Hero() {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % rotatingPhrases.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative flex min-h-[82vh] flex-col items-center justify-center overflow-hidden bg-[#080511] px-6 pt-28 pb-20 text-center">
      {/* Warm Electric Purple Glow (No Grid) */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7e22ce]/20 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="inline-flex items-center rounded-full border border-[#3b2366] bg-[#120a24] px-4 py-1.5 text-[11px] font-bold tracking-[0.22em] text-[#c084fc] uppercase">
          Software • Cloud &amp; DevOps • Data &amp; Branding
        </div>

        <h1 className="mt-7 font-[family-name:var(--font-heading)] text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
          <span className="block" aria-label={headlineLineOne}>
            {headlineLineOne.split('').map((char, idx) => (
              <span
                key={`${char}-${idx}`}
                className="animate-letter-reveal"
                style={{ animationDelay: `${idx * 35}ms` }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </span>

          <span
            key={rotatingPhrases[phraseIndex]}
            className="animate-word-cycle mt-2 block bg-gradient-to-r from-[#d8b4fe] via-[#c084fc] to-[#a855f7] bg-clip-text text-transparent"
          >
            {rotatingPhrases[phraseIndex]}
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#b8b2c8] sm:text-lg">
          We build custom web apps, cloud setups, live business reporting, and
          clean visual identity so teams can move faster without server
          headaches.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/services"
            className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7e22ce] to-[#9333ea] px-7 py-3.5 text-sm font-bold text-white shadow-[0_0_28px_rgba(147,51,234,0.45)] transition-all duration-200 hover:from-[#9333ea] hover:to-[#a855f7] hover:shadow-[0_0_38px_rgba(168,85,247,0.65)]"
          >
            <span>Explore Services</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}