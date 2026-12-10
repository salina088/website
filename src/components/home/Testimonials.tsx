import { Star, Quote } from 'lucide-react';

interface ClientReview {
  id: string;
  name: string;
  initials: string;
  role: string;
  companyTag: string;
  quote: string;
  featured?: boolean;
}

const reviews: ClientReview[] = [
  {
    id: 'prakash',
    name: 'Prakash Neupane',
    initials: 'PN',
    role: 'Operations Head',
    companyTag: 'Logistics & Ops',
    quote:
      'SynthBit took time to understand how our daily schedules and records actually run before writing a single line of code. Rollouts were smooth and their support stays genuinely responsive.',
    featured: true,
  },
  {
    id: 'sabina',
    name: 'Sabina Tamang',
    initials: 'ST',
    role: 'Creative Director',
    companyTag: 'Brand Studio',
    quote:
      'They brought real order to our brand visuals and layouts, turning rough ideas into clean, consistent design choices.',
  },
  {
    id: 'ramesh',
    name: 'Ramesh Khatri',
    initials: 'RK',
    role: 'Managing Director',
    companyTag: 'Retail & Trade',
    quote:
      'Practical mindset from day one—focused on solving the real operational bottleneck cleanly instead of overcomplicating things.',
  },
  {
    id: 'manisha',
    name: 'Manisha Acharya',
    initials: 'MA',
    role: 'Client Success Lead',
    companyTag: 'Advisory Services',
    quote:
      'Clear communication from planning through launch. Whenever a question came up, SynthBit stepped in quickly with helpful fixes.',
  },
  {
    id: 'sandesh',
    name: 'Sandesh Rai',
    initials: 'SR',
    role: 'Infrastructure Lead',
    companyTag: 'Cloud Systems',
    quote:
      'Our deployments and reporting views feel much more dependable now, saving our team hours of routine troubleshooting every week.',
    featured: true,
  },
  {
    id: 'kabita',
    name: 'Kabita Magar',
    initials: 'KM',
    role: 'Business Owner',
    companyTag: 'Hospitality',
    quote:
      'Calm, thorough, and reliable. SynthBit delivered on schedule and continues to support our team with genuine care.',
  },
];

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-[#f7f5fc] py-24 text-[#0f0a1f]">
      {/* Subtle Soft-Lilac Ambient Accent */}
      <div className="pointer-events-none absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-[#c084fc]/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-[#818cf8]/15 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        {/* Modern Editorial Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ddd6fe] bg-white px-3.5 py-1 text-[11px] font-bold tracking-[0.22em] text-[#7e22ce] uppercase shadow-xs">
              Client Perspectives
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-[#0f0a1f] sm:text-5xl">
              Trusted by teams{' '}
              <span className="bg-gradient-to-r from-[#7e22ce] via-[#9333ea] to-[#c026d3] bg-clip-text text-transparent">
                building for growth.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-[#524b66]">
            Direct feedback from leaders and teams across Nepal who rely on
            SynthBit for clean systems, visual craft, and steady care.
          </p>
        </div>

        {/* Modern Bento Grid (Asymmetric Featured + Clean Cards) */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((item) => (
            <article
              key={item.id}
              className={`group relative flex flex-col justify-between rounded-3xl border p-7 transition-all duration-300 hover:-translate-y-1 ${
                item.featured
                  ? 'border-[#d8b4fe] bg-gradient-to-br from-white via-[#faf7ff] to-[#f3ebff] shadow-[0_18px_40px_-15px_rgba(126,34,206,0.16)]'
                  : 'border-[#e5e0f2] bg-white shadow-[0_10px_30px_-15px_rgba(15,10,31,0.08)] hover:border-[#c084fc]'
              }`}
            >
              <div>
                {/* Top Row: Stars + Category Pill */}
                <div className="flex items-center justify-between gap-3">
                  <div
                    className="flex items-center gap-1 text-amber-500"
                    aria-label="5 out of 5 stars"
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>

                  <span className="rounded-full bg-[#f3e8ff] px-3 py-1 text-[11px] font-semibold text-[#7e22ce]">
                    {item.companyTag}
                  </span>
                </div>

                {/* Quote */}
                <blockquote className="mt-5 text-[15px] leading-relaxed font-medium text-[#1e1933]">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
              </div>

              {/* Bottom Author Bar */}
              <div className="mt-7 flex items-center justify-between border-t border-[#efeaf8] pt-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7e22ce] to-[#a855f7] font-[family-name:var(--font-heading)] text-xs font-extrabold text-white shadow-sm">
                    {item.initials}
                  </div>
                  <div>
                    <h3 className="font-[family-name:var(--font-heading)] text-sm font-bold text-[#0f0a1f]">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#645c7a]">{item.role}</p>
                  </div>
                </div>

                <Quote className="h-5 w-5 text-[#d8b4fe] transition-colors group-hover:text-[#9333ea]" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}