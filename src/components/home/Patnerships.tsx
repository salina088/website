'use client';

import { useState } from 'react';
import {
  GraduationCap,
  Plane,
  Armchair,
  Sofa,
  Factory,
  ArrowUpRight,
} from 'lucide-react';

interface Partner {
  id: string;
  name: string;
  monogram: string;
  category: string;
  highlight: string;
  logoSrc?: string;
  icon: typeof GraduationCap;
}

const partners: Partner[] = [
  {
    id: 'grace',
    name: 'Grace Consultancy',
    monogram: 'GC',
    category: 'Education & Migration',
    highlight:
      'Clearer guidance workflows and dependable web presence for students and advisors.',
    logoSrc: '/images/grace.jpg',
    icon: GraduationCap,
  },
  {
    id: 'omkara',
    name: 'Omkara Travels',
    monogram: 'OT',
    category: 'Tours & Transport',
    highlight:
      'Smooth route coordination and responsive booking touchpoints built for travelers.',
    logoSrc: '/images/omkara.jpg',
    icon: Plane,
  },
  {
    id: 'bhattarai',
    name: 'Bhattarai Furniture',
    monogram: 'BF',
    category: 'Woodcraft & Interiors',
    highlight:
      'Craftsmanship presented cleanly with structured catalogs and tailored client inquiries.',
    logoSrc: '/images/bhattarai.jpg',
    icon: Armchair,
  },
  {
    id: 'livo',
    name: 'Livo Furniture',
    monogram: 'LF',
    category: 'Modern Living Spaces',
    highlight:
      'Refined product presentation and fast browsing for contemporary home pieces.',
    logoSrc: '/images/livo.jpg',
    icon: Sofa,
  },
  {
    id: 'siya',
    name: 'Siya Steels',
    monogram: 'SS',
    category: 'Steel & Manufacturing',
    highlight:
      'Structured operational clarity and reliable systems built for heavy everyday demand.',
    logoSrc: '/images/siya.jpg',
    icon: Factory,
  },
];

export default function Partnerships() {
  const [activeId, setActiveId] = useState<string>(partners[0].id);
  const current = partners.find((p) => p.id === activeId) ?? partners[0];
  const ActiveIcon = current.icon;

  return (
    <section className="relative overflow-hidden border-t border-[#241540] bg-[#080511] py-24">
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7e22ce]/15 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-5xl px-6">
        <div className="text-center">
          <span className="inline-block rounded-full border border-[#3b2366] bg-[#120a24] px-4 py-1 text-[11px] font-bold tracking-[0.22em] text-[#c084fc] uppercase">
            Trusted Partnerships
          </span>
          <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Built With Our{' '}
            <span className="bg-gradient-to-r from-[#d8b4fe] via-[#c084fc] to-[#a855f7] bg-clip-text text-transparent">
              Partners
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#b8b2c8] sm:text-base">
            Organizations and teams that rely on SynthBit for dependable
            systems, clear workflows, and lasting tools.
          </p>
        </div>

        {/* Selector Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#2a194a] bg-[#120a24] p-2 sm:rounded-full">
          {partners.map((partner) => {
            const isSelected = partner.id === current.id;
            return (
              <button
                key={partner.id}
                type="button"
                onClick={() => setActiveId(partner.id)}
                onMouseEnter={() => setActiveId(partner.id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-wide transition-all duration-200 sm:text-sm ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white shadow-[0_0_20px_rgba(147,51,234,0.45)]'
                    : 'text-[#b8b2c8] hover:bg-[#190e30] hover:text-white'
                }`}
              >
                {partner.logoSrc ? (
                  <img
                    src={partner.logoSrc}
                    alt={partner.name}
                    className="h-5 w-5 rounded-full bg-white object-contain p-0.5"
                  />
                ) : (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[10px] font-extrabold text-[#d8b4fe]">
                    {partner.monogram}
                  </span>
                )}
                <span>{partner.name}</span>
              </button>
            );
          })}
        </div>

        {/* Spotlight Card */}
        <div
          key={current.id}
          className="animate-word-cycle mt-8 rounded-2xl border border-[#2a194a] bg-[#130b24] p-7 shadow-[0_16px_45px_rgba(6,3,15,0.7)] sm:p-9"
        >
          <div className="flex flex-col items-center justify-between gap-8 md:flex-row md:text-left">
            <div className="flex h-32 w-52 shrink-0 items-center justify-center rounded-xl border border-[#2f1c52] bg-[#0b0617] p-4">
              {current.logoSrc ? (
                <img
                  src={current.logoSrc}
                  alt={current.name}
                  className="max-h-full max-w-full rounded-lg bg-white/95 p-2 object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#3b2366] bg-[#170d2e] text-[#c084fc]">
                    <ActiveIcon className="h-6 w-6" />
                  </div>
                  <span className="font-[family-name:var(--font-heading)] text-lg font-extrabold tracking-wider text-[#d8b4fe]">
                    {current.monogram}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 text-center md:text-left">
              <span className="inline-block rounded-full border border-[#3b2366] bg-[#190e30] px-3 py-1 text-[11px] font-bold tracking-widest text-[#c084fc] uppercase">
                {current.category}
              </span>

              <h3 className="mt-3 font-[family-name:var(--font-heading)] text-2xl font-extrabold text-white sm:text-3xl">
                {current.name}
              </h3>

              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#b8b2c8] sm:text-base">
                {current.highlight}
              </p>
            </div>

            <div className="hidden shrink-0 items-center gap-1.5 rounded-xl border border-[#2f1c52] bg-[#180d2f] px-4 py-2 text-xs font-semibold text-[#d8b4fe] lg:inline-flex">
              <span>Partner</span>
              <ArrowUpRight className="h-4 w-4 text-[#c084fc]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}