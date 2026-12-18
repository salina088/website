import { Star, Quote } from 'lucide-react';

export interface ClientReview {
  id: string;
  name: string;
  initials?: string;
  role: string;
  companyTag: string;
  quote: string;
  rating?: number;
  featured?: boolean;
}

export interface TestimonialsCmsData {
  eyebrow: string;
  heading: string;
  highlightText: string;
  subtitle: string;
  reviews: ClientReview[];
}

export const DEFAULT_TESTIMONIALS_DATA: TestimonialsCmsData = {
  eyebrow: 'Client Perspectives',
  heading: 'Trusted by teams',
  highlightText: 'building for growth.',
  subtitle:
    'Direct feedback from leaders and teams across Nepal who rely on SynthBit for clean systems, visual craft, and steady care.',
  reviews: [
    {
      id: 'prakash',
      name: 'Prakash Neupane',
      initials: 'PN',
      role: 'Operations Head',
      companyTag: 'Logistics & Ops',
      quote:
        'SynthBit took time to understand how our daily schedules and records actually run before writing a single line of code. Rollouts were smooth and their support stays genuinely responsive.',
      rating: 5,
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
      rating: 5,
    },
    {
      id: 'ramesh',
      name: 'Ramesh Khatri',
      initials: 'RK',
      role: 'Managing Director',
      companyTag: 'Retail & Trade',
      quote:
        'Practical mindset from day one—focused on solving the real operational bottleneck cleanly instead of overcomplicating things.',
      rating: 5,
    },
    {
      id: 'manisha',
      name: 'Manisha Acharya',
      initials: 'MA',
      role: 'Client Success Lead',
      companyTag: 'Advisory Services',
      quote:
        'Clear communication from planning through launch. Whenever a question came up, SynthBit stepped in quickly with helpful fixes.',
      rating: 5,
    },
    {
      id: 'sandesh',
      name: 'Sandesh Rai',
      initials: 'SR',
      role: 'Infrastructure Lead',
      companyTag: 'Cloud Systems',
      quote:
        'Our deployments and reporting views feel much more dependable now, saving our team hours of routine troubleshooting every week.',
      rating: 5,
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
      rating: 5,
    },
  ],
};

interface TestimonialsProps {
  data?: Partial<TestimonialsCmsData> | null;
}

function getInitials(name: string, initials?: string): string {
  if (initials?.trim()) return initials.trim().slice(0, 2).toUpperCase();
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Testimonials({ data }: TestimonialsProps) {
  const sectionData: TestimonialsCmsData = {
    ...DEFAULT_TESTIMONIALS_DATA,
    ...(data ?? {}),
    reviews:
      data?.reviews && data.reviews.length > 0
        ? data.reviews
        : DEFAULT_TESTIMONIALS_DATA.reviews,
  };

  return (
    <section className="relative overflow-hidden border-t border-[#639CC5]/25 bg-[#F4F8FB] py-24 text-[#03203D]">
      <div className="pointer-events-none absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-[#639CC5]/20 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#639CC5]/45 bg-white px-3.5 py-1 text-[11px] font-bold tracking-[0.2em] text-[#03203D] uppercase shadow-2xs">
              {sectionData.eyebrow}
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-[-0.025em] text-[#03203D] sm:text-5xl">
              {sectionData.heading}{' '}
              <span className="bg-gradient-to-r from-[#03203D] via-[#2B638E] to-[#639CC5] bg-clip-text text-transparent">
                {sectionData.highlightText}
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-[1.68] tracking-[0.005em] text-[#03203D]/75">
            {sectionData.subtitle}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sectionData.reviews.map((item, index) => {
            const starCount = Math.min(5, Math.max(1, Number(item.rating ?? 5) || 5));
            const initials = getInitials(item.name, item.initials);

            return (
              <article
                key={`${item.id}-${index}`}
                className={`group relative flex flex-col justify-between rounded-3xl border p-7 transition-all duration-300 hover:-translate-y-1.5 ${
                  item.featured
                    ? 'border-[#639CC5] bg-gradient-to-br from-white via-[#F9FBFD] to-[#E6EFF6] shadow-[0_18px_40px_-15px_rgba(3,32,61,0.18)]'
                    : 'border-[#639CC5]/25 bg-white shadow-[0_10px_30px_-15px_rgba(3,32,61,0.08)] hover:border-[#639CC5]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${starCount} out of 5 stars`}
                    >
                      {Array.from({ length: starCount }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-[#639CC5] text-[#639CC5]"
                        />
                      ))}
                    </div>

                    <span className="rounded-full bg-[#E6EFF6] px-3 py-1 text-[11px] font-bold tracking-[0.02em] text-[#03203D]">
                      {item.companyTag}
                    </span>
                  </div>

                  <blockquote className="mt-5 text-[15.5px] leading-[1.7] font-normal tracking-[0.005em] text-[#03203D]/90">
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-[#639CC5]/20 pt-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#03203D] to-[#639CC5] font-[family-name:var(--font-heading)] text-xs font-extrabold text-white shadow-xs">
                      {initials}
                    </div>
                    <div>
                      <h3 className="font-[family-name:var(--font-heading)] text-sm font-bold tracking-[-0.01em] text-[#03203D]">
                        {item.name}
                      </h3>
                      <p className="text-xs tracking-[0.01em] text-[#03203D]/65">
                        {item.role}
                      </p>
                    </div>
                  </div>

                  <Quote className="h-5 w-5 text-[#639CC5]/65 transition-colors duration-300 group-hover:text-[#03203D]" />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}