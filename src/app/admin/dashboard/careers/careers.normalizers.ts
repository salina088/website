import type {
  CareersHeroContent,
  CareersHiringStep,
  CareersLifeContent,
  CareersLifeHighlight,
  CareersRoleItem,
  CareersStudioContent,
} from "./careers.types";

export const DEFAULT_CAREERS_CONTENT: CareersStudioContent = {
  hero: {
    badge: "CAREERS AT SYNTHBIT",
    headline: "Build Meaningful Software",
    highlightText: "With Our Team",
    description:
      "Join engineers, designers, and problem-solvers in Butwal building modern web platforms, cloud systems, and data-driven products.",
    ctaLabel: "View Open Roles",
    locationTag: "Butwal",
    snapshotSummary: "Craft · Clarity · Mentorship",
  },
  life: {
    eyebrow: "LIFE & CULTURE",
    heading: "Built Around Craft, Ownership & Continuous Learning",
    description:
      "We pair structured mentorship with real client delivery so engineers and designers grow fast without guesswork.",
    highlights: [
      {
        id: "life-1",
        title: "Code Reviews & Pair Debugging",
        description:
          "Direct architectural feedback from senior engineers on every pull request.",
        tag: "Mentorship",
      },
      {
        id: "life-2",
        title: "Butwal & Hybrid Workflows",
        description:
          "Collaborate in-person in Butwal with flexible hybrid routines when deep focus is needed.",
        tag: "Flexibility",
      },
      {
        id: "life-3",
        title: "Production Client Products",
        description:
          "Ship real full-stack web platforms, cloud tools, and data systems used by active teams.",
        tag: "Impact",
      },
    ],
  },
  roles: [
    {
      id: "role-sb-01",
      code: "SB-01",
      title: "Frontend Developer (React / Next.js)",
      department: "Engineering",
      type: "Full-Time",
      location: "Butwal / Hybrid",
      summary:
        "Build responsive, accessible web interfaces with Next.js, TypeScript, and Tailwind CSS.",
      requirements: [
        "Strong grasp of React, TypeScript, and modern CSS",
        "Attention to UI detail, performance, and clean component architecture",
      ],
      active: true,
    },
    {
      id: "role-sb-02",
      code: "SB-02",
      title: "Full-Stack Web Developer",
      department: "Engineering",
      type: "Full-Time",
      location: "Butwal / Hybrid",
      summary:
        "Design end-to-end features across Next.js frontends, REST APIs, and MongoDB schemas.",
      requirements: [
        "Experience with Node.js, Next.js App Router, and MongoDB",
        "Comfort debugging full-stack flows and writing maintainable APIs",
      ],
      active: true,
    },
    {
      id: "role-sb-03",
      code: "SB-03",
      title: "UI/UX & Brand Designer",
      department: "Design",
      type: "Full-Time",
      location: "Butwal / Hybrid",
      summary:
        "Craft cohesive product interfaces, design systems, and visual brand assets.",
      requirements: [
        "Proficiency in Figma, typography, spacing, and design tokens",
        "Ability to collaborate closely with frontend developers",
      ],
      active: true,
    },
  ],
  hiringProcess: [
    {
      id: "step-1",
      stepNumber: 1,
      title: "Application & Portfolio Review",
      description:
        "Share your GitHub, portfolio, or shipped projects so we can see how you build.",
      duration: "2–3 Days",
    },
    {
      id: "step-2",
      stepNumber: 2,
      title: "Practical Task or Code Walkthrough",
      description:
        "Complete a focused real-world exercise or walk through an existing project with our engineers.",
      duration: "45 Mins",
    },
    {
      id: "step-3",
      stepNumber: 3,
      title: "Team Conversation & Offer",
      description:
        "Meet the team in Butwal or online to align on growth goals, workflow, and start date.",
      duration: "30 Mins",
    },
  ],
};

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0
    ? value
    : fallback;
}

function asStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0
  );
  return cleaned.length > 0 ? cleaned : fallback;
}

function normalizeHero(raw: unknown): CareersHeroContent {
  const src =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const def = DEFAULT_CAREERS_CONTENT.hero;

  return {
    badge: asString(src.badge, def.badge),
    headline: asString(src.headline, def.headline),
    highlightText: asString(src.highlightText, def.highlightText),
    description: asString(src.description, def.description),
    ctaLabel: asString(src.ctaLabel, def.ctaLabel),
    locationTag: asString(src.locationTag, def.locationTag),
    snapshotSummary: asString(src.snapshotSummary, def.snapshotSummary),
  };
}

function normalizeLife(raw: unknown): CareersLifeContent {
  const src =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const def = DEFAULT_CAREERS_CONTENT.life;

  const rawHighlights = Array.isArray(src.highlights) ? src.highlights : null;
  const highlights: CareersLifeHighlight[] = rawHighlights
    ? rawHighlights.map((item, idx) => {
        const entry =
          item && typeof item === "object"
            ? (item as Record<string, unknown>)
            : {};
        const fallbackItem = def.highlights[idx] ?? {
          id: `life-${idx + 1}`,
          title: "Team Highlight",
          description: "",
        };
        return {
          id: asString(entry.id, fallbackItem.id),
          title: asString(entry.title, fallbackItem.title),
          description: asString(entry.description, fallbackItem.description),
          tag: typeof entry.tag === "string" ? entry.tag : fallbackItem.tag,
        };
      })
    : def.highlights;

  return {
    eyebrow: typeof src.eyebrow === "string" ? src.eyebrow : def.eyebrow,
    heading: asString(src.heading, def.heading),
    description: asString(src.description, def.description),
    highlights,
  };
}

function normalizeRoles(raw: unknown): CareersRoleItem[] {
  if (!Array.isArray(raw)) return DEFAULT_CAREERS_CONTENT.roles;

  return raw.map((item, idx) => {
    const entry =
      item && typeof item === "object" ? (item as Record<string, unknown>) : {};
    const fallback = DEFAULT_CAREERS_CONTENT.roles[idx] ?? {
      id: `role-${idx + 1}`,
      code: `SB-0${idx + 1}`,
      title: "Open Role",
      department: "Engineering",
      type: "Full-Time",
      location: "Butwal / Hybrid",
    };

    return {
      id: asString(entry.id ?? entry._id, fallback.id),
      code: asString(entry.code, fallback.code),
      title: asString(entry.title, fallback.title),
      department: asString(entry.department, fallback.department),
      type: asString(entry.type, fallback.type),
      location: asString(entry.location, fallback.location),
      summary:
        typeof entry.summary === "string" ? entry.summary : fallback.summary,
      requirements: asStringArray(
        entry.requirements,
        fallback.requirements ?? []
      ),
      active: typeof entry.active === "boolean" ? entry.active : true,
    };
  });
}

function normalizeHiringProcess(raw: unknown): CareersHiringStep[] {
  if (!Array.isArray(raw)) return DEFAULT_CAREERS_CONTENT.hiringProcess;

  return raw.map((item, idx) => {
    const entry =
      item && typeof item === "object" ? (item as Record<string, unknown>) : {};
    const fallback = DEFAULT_CAREERS_CONTENT.hiringProcess[idx] ?? {
      id: `step-${idx + 1}`,
      stepNumber: idx + 1,
      title: `Step ${idx + 1}`,
      description: "",
    };

    return {
      id: asString(entry.id, fallback.id),
      stepNumber:
        typeof entry.stepNumber === "number"
          ? entry.stepNumber
          : fallback.stepNumber,
      title: asString(entry.title, fallback.title),
      description: asString(entry.description, fallback.description),
      duration:
        typeof entry.duration === "string" ? entry.duration : fallback.duration,
    };
  });
}

export function normalizeCareersContent(raw: unknown): CareersStudioContent {
  const src =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  return {
    hero: normalizeHero(src.hero),
    life: normalizeLife(src.life),
    roles: normalizeRoles(src.roles),
    hiringProcess: normalizeHiringProcess(src.hiringProcess ?? src.process),
  };
}
