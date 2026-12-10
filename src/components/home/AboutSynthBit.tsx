import { ImagePlus } from 'lucide-react';

const callouts = [
  {
    label: 'Product Engineering',
    position: 'top-5 -left-3 sm:-left-6',
  },
  {
    label: 'On-Time Delivery',
    position: 'top-10 -right-3 sm:-right-6',
  },
  {
    label: 'Smart Workflows',
    position: 'bottom-10 -left-3 sm:-left-6',
  },
  {
    label: 'Dedicated Support',
    position: 'bottom-5 -right-3 sm:-right-6',
  },
];

// Set your picture path from public/images/ (e.g., '/images/about.jpg')
const imageSrc = '/images/woman.jpg';

export default function AboutSynthBit() {
  return (
    <section className="relative overflow-hidden border-t border-[#241540] bg-[#080511] py-24">
      {/* Ambient Violet Glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7e22ce]/15 blur-[155px]" />

      <div className="relative z-10 mx-auto max-w-6xl px-6">
        {/* Centered Eyebrow & Fresh Headline */}
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.28em] text-[#c084fc] uppercase">
            About SynthBit
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Crafting Systems That{' '}
            <span className="bg-gradient-to-r from-[#d8b4fe] via-[#c084fc] to-[#9333ea] bg-clip-text text-transparent">
              Move Businesses Forward
            </span>
          </h2>
        </div>

        {/* Left Story + Right Picture Frame with Floating Pills */}
        <div className="mt-14 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy (No Links or Buttons) */}
          <div className="lg:col-span-6">
            <p className="text-base leading-relaxed text-[#b8b2c8] sm:text-lg">
              We partner with growing organizations to design, build, and
              maintain dependable software, clear reporting workflows, and
              cohesive brand visuals. Backed by thoughtful engineering, steady
              communication, and genuine care for everyday usability, we focus
              on solutions that work reliably from day one and scale smoothly
              over time.
            </p>
          </div>

          {/* Right Picture Slot + Floating Callouts */}
          <div className="relative flex items-center justify-center lg:col-span-6">
            <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-[#9333ea]/20 blur-[100px]" />

            <div className="relative w-full max-w-md">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#2a194a] bg-[#130b24] shadow-[0_20px_55px_rgba(6,3,15,0.85)]">
                {imageSrc ? (
                  <img
                    src={imageSrc}
                    alt="SynthBit team and workspace"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#1c0f38] via-[#130b24] to-[#0b0617] p-6 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#3b2366] bg-[#190e30] text-[#c084fc]">
                      <ImagePlus className="h-6 w-6" />
                    </div>
                    <p className="text-xs font-medium tracking-wider text-[#b8b2c8] uppercase">
                      Add your image in public/images/
                    </p>
                  </div>
                )}
              </div>

              {/* Floating Callout Pills */}
              {callouts.map((pill) => (
                <div
                  key={pill.label}
                  className={`absolute ${pill.position} rounded-xl border border-[#3b2366] bg-[#130b24]/95 px-3.5 py-2 text-xs font-semibold text-white shadow-[0_10px_28px_rgba(6,3,15,0.85)] backdrop-blur-md`}
                >
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#c084fc]" />
                    <span>{pill.label}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}