export default function AboutSynthBit() {
  return (
    <section className="relative overflow-hidden border-t border-[#639CC5]/25 bg-[#E6EFF6] py-24">
      <div className="pointer-events-none absolute -right-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-[#639CC5]/25 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Photo Frame */}
          <div className="relative lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#639CC5]/40 bg-white p-2.5 shadow-[0_24px_50px_-12px_rgba(3,32,61,0.18)]">
              <img
                src="/images/woman.jpg"
                alt="SynthBit engineering and design team"
                className="h-[420px] w-full rounded-2xl object-cover transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>

            {/* Floating Callout Card */}
            <div className="animate-float-slow absolute -bottom-5 right-6 rounded-2xl border border-[#639CC5]/40 bg-white/95 px-5 py-3.5 shadow-[0_14px_30px_rgba(3,32,61,0.12)] backdrop-blur-md">
              <p className="text-[11px] font-bold tracking-[0.2em] text-[#639CC5] uppercase">
                Butwal, Nepal
              </p>
              <p className="mt-0.5 font-[family-name:var(--font-heading)] text-sm font-extrabold tracking-[-0.01em] text-[#03203D]">
                Human-First Engineering
              </p>
            </div>
          </div>

          {/* Right Editorial Story */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#639CC5]/45 bg-white px-3.5 py-1 text-xs font-bold tracking-[0.2em] text-[#03203D] uppercase shadow-2xs">
              About SynthBit
            </span>

            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl leading-[1.12] font-extrabold tracking-[-0.025em] text-[#03203D] sm:text-5xl">
              Practical systems crafted with{' '}
              <span className="text-[#2B638E]">precision and care.</span>
            </h2>

            <p className="mt-6 text-[17px] leading-[1.72] font-normal tracking-[0.005em] text-[#03203D]/80 sm:text-lg">
              SynthBit Group Pvt. Ltd. helps businesses replace fragmented
              spreadsheets and slow routines with reliable software, steady
              cloud infrastructure, and clear visual branding.
            </p>

            <p className="mt-4 text-[16px] leading-[1.72] font-normal tracking-[0.005em] text-[#03203D]/75">
              We take time to understand how your team works on the ground
              before writing code—so every rollout feels natural, dependable,
              and easy to maintain.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}