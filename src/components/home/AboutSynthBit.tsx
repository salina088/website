export interface AboutSynthBitCmsData {
  eyebrow: string;
  heading: string;
  highlightText: string;
  paragraphOne: string;
  paragraphTwo: string;
  imageUrl: string;
  imageAlt: string;
}

export const DEFAULT_ABOUT_SYNTHBIT_DATA: AboutSynthBitCmsData = {
  eyebrow: 'About SynthBit',
  heading: 'Practical systems crafted with',
  highlightText: 'precision and care.',
  paragraphOne:
    'SynthBit Group Pvt. Ltd. helps businesses replace fragmented spreadsheets and slow routines with reliable software, steady cloud infrastructure, and clear visual branding.',
  paragraphTwo:
    'We take time to understand how your team works on the ground before writing code—so every rollout feels natural, dependable, and easy to maintain.',
  imageUrl: '/images/woman.jpg',
  imageAlt: 'SynthBit engineering and design team',
};

interface AboutSynthBitProps {
  data?: Partial<AboutSynthBitCmsData> | null;
}

export default function AboutSynthBit({ data }: AboutSynthBitProps) {
  const sectionData: AboutSynthBitCmsData = {
    ...DEFAULT_ABOUT_SYNTHBIT_DATA,
    ...(data ?? {}),
  };

  return (
    <section className="relative overflow-hidden border-t border-[#639CC5]/25 bg-[#E6EFF6] py-24">
      <div className="pointer-events-none absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#639CC5]/25 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Photo Frame */}
          <div className="relative lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#639CC5]/40 bg-white p-2.5 shadow-[0_24px_50px_-12px_rgba(3,32,61,0.18)]">
              <img
                src={sectionData.imageUrl || DEFAULT_ABOUT_SYNTHBIT_DATA.imageUrl}
                alt={sectionData.imageAlt || DEFAULT_ABOUT_SYNTHBIT_DATA.imageAlt}
                className="h-[420px] w-full rounded-2xl object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
          </div>

          {/* Right Editorial Story */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#639CC5]/45 bg-white px-3.5 py-1 text-xs font-bold tracking-[0.2em] text-[#03203D] uppercase shadow-2xs">
              {sectionData.eyebrow}
            </span>

            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl leading-[1.12] font-extrabold tracking-[-0.025em] text-[#03203D] sm:text-5xl">
              {sectionData.heading}{' '}
              <span className="text-[#2B638E]">{sectionData.highlightText}</span>
            </h2>

            <p className="mt-6 text-[17px] leading-[1.72] font-normal tracking-[0.005em] text-[#03203D]/80 sm:text-lg">
              {sectionData.paragraphOne}
            </p>

            <p className="mt-4 text-[16px] leading-[1.72] font-normal tracking-[0.005em] text-[#03203D]/75">
              {sectionData.paragraphTwo}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}