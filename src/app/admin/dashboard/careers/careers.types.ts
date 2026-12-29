export interface CareersHeroContent {
  badge: string;
  headline: string;
  highlightText: string;
  description: string;
  ctaLabel: string;
  locationTag: string;
  snapshotSummary: string;
}

export interface CareersRoleItem {
  id: string;
  code: string;
  title: string;
  department: string;
  type: string;
  location: string;
  summary?: string;
  requirements?: string[];
  active?: boolean;
}

export interface CareersLifeHighlight {
  id: string;
  title: string;
  description: string;
  tag?: string;
}

export interface CareersLifeContent {
  eyebrow?: string;
  heading: string;
  description: string;
  highlights: CareersLifeHighlight[];
}

export interface CareersHiringStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  duration?: string;
}

export interface CareersStudioContent {
  hero: CareersHeroContent;
  life: CareersLifeContent;
  roles: CareersRoleItem[];
  hiringProcess: CareersHiringStep[];
}

export type CareersSectionKey = "hero" | "life" | "roles" | "process";