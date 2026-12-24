export interface PartnerItem {
  id: string;
  name: string;
  sector: string;
  summary: string;
  logoUrl?: string;
  badge?: string;
}

export interface ExpertiseTrack {
  code: string; // "01" | "02" | "03" | "04"
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  imageUrl?: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  tag: string;
  quote: string;
  rating: number;
}

export interface HomeHeroContent {
  tagline: string;
  headline: string;
  gradientHighlight: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  showDivider: boolean;
}

export interface HomePageContent {
  hero: HomeHeroContent;
  partners: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    items: PartnerItem[];
  };
  expertise: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    tracks: ExpertiseTrack[];
  };
  about: {
    eyebrow: string;
    heading: string;
    paragraphOne: string;
    paragraphTwo: string;
    imageUrl: string;
  };
  testimonials: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    items: TestimonialItem[];
  };
}

export const DEFAULT_HOME_CONTENT: HomePageContent = {
  hero: {
    tagline: "SOFTWARE ENGINEERED",
    headline: "Custom Software",
    gradientHighlight: "Engineered To Scale",
    subheadline:
      "SynthBit builds dependable business applications, resilient cloud infrastructure, and clear visual identities tailored for ambitious teams.",
    primaryCtaLabel: "Explore Our Services",
    primaryCtaHref: "/services",
    secondaryCtaLabel: "Inside SynthBit",
    secondaryCtaHref: "/about",
    showDivider: true,
  },
  partners: {
    eyebrow: "TRUSTED PARTNERSHIPS",
    heading: "Built With Our Partners",
    subtitle:
      "Organizations and teams that rely on SynthBit for dependable systems, clear workflows, and lasting tools.",
    items: [
      {
        id: "omkara",
        name: "Omkara Travels",
        sector: "TRAVEL & MOBILITY",
        summary:
          "Streamlined booking coordination and responsive support for smooth journeys.",
        logoUrl: "/images/omkara.jpg",
        badge: "Partner",
      },
    ],
  },
  expertise: {
    eyebrow: "WHAT WE DO TOGETHER",
    heading: "Built For How Real Teams Work",
    subtitle:
      "Clean systems, thoughtful visuals, and steady support that make everyday work feel effortless.",
    tracks: [
      {
        code: "01",
        title: "Data Analytics & Business Intelligence",
        subtitle: "Clarity across every daily metric",
        description:
          "Interactive reporting dashboards and structured data pipelines that turn daily records into clear, actionable insights for faster decisions.",
        tags: ["Live KPI Dashboards", "Automated Reports", "Trend Forecasting"],
        imageUrl: "/images/expertise-01.jpg",
      },
      {
        code: "02",
        title: "IT Consulting & Maintenance Support",
        subtitle: "Steady care that keeps teams moving",
        description:
          "Proactive infrastructure audits, preventive maintenance, and responsive technical support.",
        tags: ["System Health Audits", "Scheduled Backups", "Dedicated Support"],
        imageUrl: "/images/expertise-02.jpg",
      },
      {
        code: "03",
        title: "Graphic Design & Branding Solutions",
        subtitle: "Visual identity built to stand out",
        description:
          "Cohesive brand systems, UI assets, and marketing collateral.",
        tags: ["Brand Guidelines", "UI Systems", "Print & Digital"],
        imageUrl: "/images/expertise-03.jpg",
      },
      {
        code: "04",
        title: "Cloud Computing & DevOps",
        subtitle: "Resilient hosting and effortless releases",
        description:
          "Automated deployments, monitoring, and scalable cloud architecture.",
        tags: ["CI/CD Pipelines", "Zero-Downtime Deploys", "Cloud Security"],
        imageUrl: "/images/expertise-04.jpg",
      },
    ],
  },
  about: {
    eyebrow: "ABOUT SYNTHBIT",
    heading: "Practical systems crafted with precision and care.",
    paragraphOne:
      "SynthBit Group Pvt. Ltd. helps businesses replace fragmented spreadsheets and slow routines with reliable software, steady cloud infrastructure, and clear visual branding.",
    paragraphTwo:
      "We take time to understand how your team works on the ground before writing code—so every rollout feels natural, dependable, and easy to maintain.",
    imageUrl: "/images/about-team.jpg",
  },
  testimonials: {
    eyebrow: "CLIENT PERSPECTIVES",
    heading: "Trusted by teams building for growth.",
    subtitle:
      "Direct feedback from leaders and teams across Nepal who rely on SynthBit for clean systems, visual craft, and steady care.",
    items: [
      {
        id: "prakash",
        name: "Prakash Neupane",
        role: "Operations Head",
        tag: "Logistics & Ops",
        quote:
          "SynthBit took time to understand how our daily schedules and records actually run before writing a single line of code.",
        rating: 5,
      },
    ],
  },
};

export function mergeHomeContent(
  partial?: Partial<HomePageContent> | null
): HomePageContent {
  if (!partial) return DEFAULT_HOME_CONTENT;
  const fallbackPartner = DEFAULT_HOME_CONTENT.partners.items[0];
  return {
    hero: {
      ...DEFAULT_HOME_CONTENT.hero,
      ...(partial.hero ?? {}),
    },
    partners: {
      ...DEFAULT_HOME_CONTENT.partners,
      ...(partial.partners ?? {}),
      items: partial.partners?.items?.length
        ? partial.partners.items.map((item, idx) => ({
            ...fallbackPartner,
            ...item,
            logoUrl:
              item.logoUrl ??
              DEFAULT_HOME_CONTENT.partners.items[idx]?.logoUrl ??
              fallbackPartner.logoUrl,
          }))
        : DEFAULT_HOME_CONTENT.partners.items,
    },
    expertise: {
      ...DEFAULT_HOME_CONTENT.expertise,
      ...(partial.expertise ?? {}),
      tracks: partial.expertise?.tracks?.length
        ? partial.expertise.tracks.map((track, idx) => {
            const fallbackTrack = DEFAULT_HOME_CONTENT.expertise.tracks[idx % 4];
            return {
              ...fallbackTrack,
              ...track,
              imageUrl: track.imageUrl ?? fallbackTrack.imageUrl,
            };
          })
        : DEFAULT_HOME_CONTENT.expertise.tracks,
    },
    about: {
      ...DEFAULT_HOME_CONTENT.about,
      ...(partial.about ?? {}),
    },
    testimonials: {
      ...DEFAULT_HOME_CONTENT.testimonials,
      ...(partial.testimonials ?? {}),
      items: partial.testimonials?.items?.length
        ? partial.testimonials.items
        : DEFAULT_HOME_CONTENT.testimonials.items,
    },
  };
}