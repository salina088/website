export interface EnrollmentsHeroContent {
  badge: string;
  headlinePrefix: string;
  headlineHighlight: string;
  headlineSuffix: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  imageUrl: string;
}

export interface LearningStudioItem {
  key: string;
  title: string;
  description: string;
}

export interface LearningStudioContent {
  eyebrow: string;
  heading: string;
  description: string;
  imageUrl: string;
  items: LearningStudioItem[];
}

export interface TrainingProgramItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  level: string;
  duration: string;
  studentsLabel: string;
  ratingLabel: string;
  imageUrl: string;
  ctaLabel: string;
}

export interface ProgramsSectionContent {
  badge: string;
  headingPrefix: string;
  headingHighlight: string;
  headingSuffix?: string;
  subtitle: string;
  description?: string;
  programs: TrainingProgramItem[];
}

export interface TeamTestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  track: string;
  imageUrl: string;
}

export interface TestimonialsSectionContent {
  badge: string;
  heading: string;
  subtitle: string;
  items: TeamTestimonialItem[];
}

export interface EnrollmentsPageContent {
  key: string;
  hero: EnrollmentsHeroContent;
  learningStudio: LearningStudioContent;
  programsSection: ProgramsSectionContent;
  testimonialsSection: TestimonialsSectionContent;
}

// Backwards-compatible aliases
export type EnrollmentsPageContentData = EnrollmentsPageContent;
export type ProgramCmsItem = TrainingProgramItem;
export type TestimonialCmsItem = TeamTestimonialItem;

export const DEFAULT_ENROLLMENTS_CONTENT: EnrollmentsPageContent = {
  key: "default",
  hero: {
    badge: "TRAINING & MENTORSHIP",
    headlinePrefix: "Practical",
    headlineHighlight: "Engineering",
    headlineSuffix: "Training Built for Real Teams.",
    description:
      "Hands-on technical tracks, guided code reviews, and real-world project workflows designed to move learners from fundamentals to production-ready habits.",
    primaryCtaLabel: "Explore Internship Tracks",
    primaryCtaHref: "#programs",
    secondaryCtaLabel: "Hear From Our Team",
    secondaryCtaHref: "#testimonials",
    imageUrl: "/images/training/training.jpg",
  },
  learningStudio: {
    eyebrow: "LEARNING STUDIO",
    heading: "Structured Practice Over Passive Lectures",
    description:
      "Every cohort pairs focused technical modules with collaborative debugging, architecture walkthroughs, and structured progress check-ins.",
    imageUrl: "/images/training/lecture.jpg",
    items: [
      {
        key: "A",
        title: "Guided Code Walkthroughs",
        description:
          "Read, refactor, and ship real features instead of isolated toy scripts.",
      },
      {
        key: "B",
        title: "Clear Milestone Checkpoints",
        description:
          "Track weekly deliverables, UI polish, and Git workflow discipline.",
      },
      {
        key: "C",
        title: "Direct Senior Guidance",
        description:
          "Ask questions early, unblock faster, and build strong engineering habits.",
      },
    ],
  },
  programsSection: {
    badge: "OUR PROGRAMS",
    headingPrefix: "Comprehensive",
    headingHighlight: "Training",
    headingSuffix: "Programs",
    subtitle: "Industry-aligned courses designed to make you job-ready",
    description: "Industry-aligned courses designed to make you job-ready",
    programs: [
      {
        id: "fullstack",
        title: "Fullstack",
        subtitle: "Fullstack Development",
        description:
          "End-to-end web engineering across frontend, APIs, and database layers.",
        level: "beginner",
        duration: "1 hours",
        studentsLabel: "10+ students",
        ratingLabel: "4.5 rating",
        imageUrl: "/images/training/fullstack.jpg",
        ctaLabel: "Enroll Now",
      },
      {
        id: "frontend",
        title: "FrontEnd",
        subtitle: "FrontEnd Development",
        description:
          "Modern UI architecture, responsive layouts, and component state.",
        level: "beginner",
        duration: "1 hours",
        studentsLabel: "7+ students",
        ratingLabel: "4.5 rating",
        imageUrl: "/images/training/frontend.jpg",
        ctaLabel: "Enroll Now",
      },
      {
        id: "cyber-security",
        title: "Cyber Security",
        subtitle: "Get to learn about cyber security",
        description:
          "Foundational threat modeling, hardening, and defensive workflows.",
        level: "beginner",
        duration: "1 hours",
        studentsLabel: "4+ students",
        ratingLabel: "4.5 rating",
        imageUrl: "/images/training/cybersecurity.jpg",
        ctaLabel: "Enroll Now",
      },
      {
        id: "ai-training",
        title: "Artificial Intelligence Training",
        subtitle:
          "Our Artificial Intelligence Training program introduces learners to the fundamentals of AI, machine learning, data analysis, and intelligent...",
        description:
          "Explore practical AI concepts, data workflows, model basics, and real-world problem solving.",
        level: "beginner",
        duration: "1 hours",
        studentsLabel: "2+ students",
        ratingLabel: "4.5 rating",
        imageUrl: "/images/training/ai.jpg",
        ctaLabel: "Enroll Now",
      },
      {
        id: "devops",
        title: "DevOps",
        subtitle:
          "Our DevOps Training program is designed to help learners understand modern software development, deployment, automation, and...",
        description:
          "Understand version control, build pipelines, containerization, and reliable cloud releases.",
        level: "beginner",
        duration: "60 hours",
        studentsLabel: "4+ students",
        ratingLabel: "4.5 rating",
        imageUrl: "/images/training/devp.jpg",
        ctaLabel: "Enroll Now",
      },
    ],
  },
  testimonialsSection: {
    badge: "PEOPLE & CULTURE",
    heading: "What Our Team Says",
    subtitle:
      "Perspectives from builders and mentors on learning, shipping, and growing together",
    items: [
      {
        id: "rohan",
        quote:
          "Moving from tutorials to real component architecture taught me how to structure clean layouts, handle edge cases, and write code other developers can easily read.",
        author: "Rohan Shrestha",
        role: "Frontend Engineer",
        track: "Web & UI Track",
        imageUrl: "/images/training/clb.jpg",
      },
    ],
  },
};

const LEGACY_IMAGE_MAP: Record<string, string> = {
  "/images/enrollments-hero.jpg": "/images/training/training.jpg",
  "/images/learning-studio.jpg": "/images/training/lecture.jpg",
  "/images/course-fullstack.jpg": "/images/training/fullstack.jpg",
  "/images/course-frontend.jpg": "/images/training/frontend.jpg",
  "/images/course-security.jpg": "/images/training/cybersecurity.jpg",
  "/images/course-ai.jpg": "/images/training/ai.jpg",
  "/images/course-devops.jpg": "/images/training/devp.jpg",
  "/images/team-rohan.jpg": "/images/training/clb.jpg",
};

function cloneValue<T>(value: T): T {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value)) as T;
}

export function normalizeStudioImageUrl(
  rawUrl: string | undefined,
  fallback: string
): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return fallback;

  const normalized = trimmed.replace(/\\/g, "/");
  if (LEGACY_IMAGE_MAP[normalized]) return LEGACY_IMAGE_MAP[normalized];

  if (normalized.includes("/images/training/")) {
    return normalized.slice(normalized.indexOf("/images/training/"));
  }

  if (
    normalized.startsWith("/") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("http://")
  ) {
    return normalized;
  }

  return `/${normalized.replace(/^\/+/, "")}`;
}

export function hydrateStudioContent(
  incoming: Partial<EnrollmentsPageContent> | null | undefined,
  defaults: EnrollmentsPageContent = DEFAULT_ENROLLMENTS_CONTENT
): EnrollmentsPageContent {
  const safeDefaults = cloneValue(defaults);

  const heroImage = normalizeStudioImageUrl(
    incoming?.hero?.imageUrl,
    safeDefaults.hero.imageUrl
  );
  const studioImage = normalizeStudioImageUrl(
    incoming?.learningStudio?.imageUrl,
    safeDefaults.learningStudio.imageUrl
  );

  const rawPrograms = Array.isArray(incoming?.programsSection?.programs)
    ? incoming.programsSection.programs
    : [];

  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const mergedPrograms: TrainingProgramItem[] = [];

  for (let idx = 0; idx < rawPrograms.length; idx++) {
    const prog = rawPrograms[idx];
    const idKey = (prog.id || "").trim().toLowerCase();
    const titleKey = (prog.title || "").trim().toLowerCase();

    if (
      (idKey && seenIds.has(idKey)) ||
      (titleKey && seenTitles.has(titleKey))
    ) {
      continue;
    }

    const fallback =
      safeDefaults.programsSection.programs.find(
        (d) =>
          (idKey && d.id.toLowerCase() === idKey) ||
          (titleKey && d.title.toLowerCase() === titleKey)
      ) ?? safeDefaults.programsSection.programs[idx];

    const fallbackUrl = fallback?.imageUrl || "/images/training/fullstack.jpg";
    const resolvedId = idKey || fallback?.id || `program-${idx + 1}`;
    const resolvedTitle = prog.title?.trim() || fallback?.title || "Program";

    seenIds.add(resolvedId.toLowerCase());
    seenTitles.add(resolvedTitle.toLowerCase());

    mergedPrograms.push({
      id: resolvedId,
      title: resolvedTitle,
      subtitle: prog.subtitle?.trim() || fallback?.subtitle || "",
      description: prog.description?.trim() || fallback?.description || "",
      level: prog.level?.trim() || fallback?.level || "beginner",
      duration: prog.duration?.trim() || fallback?.duration || "1 hours",
      studentsLabel:
        prog.studentsLabel?.trim() || fallback?.studentsLabel || "10+ students",
      ratingLabel:
        prog.ratingLabel?.trim() || fallback?.ratingLabel || "4.5 rating",
      imageUrl: normalizeStudioImageUrl(prog.imageUrl, fallbackUrl),
      ctaLabel: prog.ctaLabel?.trim() || fallback?.ctaLabel || "Enroll Now",
    });
  }

  for (const def of safeDefaults.programsSection.programs) {
    const hasMatch =
      seenIds.has(def.id.toLowerCase()) ||
      seenTitles.has(def.title.toLowerCase());

    if (!hasMatch) {
      seenIds.add(def.id.toLowerCase());
      seenTitles.add(def.title.toLowerCase());
      mergedPrograms.push({
        ...def,
        imageUrl: normalizeStudioImageUrl(def.imageUrl, def.imageUrl),
      });
    }
  }

  const rawItems = Array.isArray(incoming?.testimonialsSection?.items)
    ? incoming.testimonialsSection.items
    : [];

  const mergedItems =
    rawItems.length > 0
      ? rawItems.map((item, idx) => {
          const fallback =
            safeDefaults.testimonialsSection.items[idx] ??
            safeDefaults.testimonialsSection.items[0];
          const fallbackUrl = fallback?.imageUrl || "/images/training/clb.jpg";
          return {
            ...(fallback ?? {}),
            ...item,
            imageUrl: normalizeStudioImageUrl(item.imageUrl, fallbackUrl),
          };
        })
      : safeDefaults.testimonialsSection.items.map((item) => ({ ...item }));

  const resolvedSubtitle =
    incoming?.programsSection?.subtitle ??
    incoming?.programsSection?.description ??
    safeDefaults.programsSection.subtitle;

  const resolvedDescription =
    incoming?.programsSection?.description ??
    incoming?.programsSection?.subtitle ??
    safeDefaults.programsSection.description ??
    safeDefaults.programsSection.subtitle;

  const resolvedHeadingSuffix =
    incoming?.programsSection?.headingSuffix ??
    safeDefaults.programsSection.headingSuffix ??
    "Programs";

  return {
    ...safeDefaults,
    ...incoming,
    key: incoming?.key || safeDefaults.key,
    hero: {
      ...safeDefaults.hero,
      ...incoming?.hero,
      imageUrl: heroImage,
    },
    learningStudio: {
      ...safeDefaults.learningStudio,
      ...incoming?.learningStudio,
      eyebrow:
        incoming?.learningStudio?.eyebrow
          ?.replace(/^[\[\s✳]+|[\]\s]+$/g, "")
          .trim() || safeDefaults.learningStudio.eyebrow,
      imageUrl: studioImage,
    },
    programsSection: {
      ...safeDefaults.programsSection,
      ...incoming?.programsSection,
      headingPrefix:
        incoming?.programsSection?.headingPrefix ??
        safeDefaults.programsSection.headingPrefix,
      headingHighlight:
        incoming?.programsSection?.headingHighlight ??
        safeDefaults.programsSection.headingHighlight,
      headingSuffix: resolvedHeadingSuffix,
      subtitle: resolvedSubtitle,
      description: resolvedDescription,
      programs: mergedPrograms,
    },
    testimonialsSection: {
      ...safeDefaults.testimonialsSection,
      ...incoming?.testimonialsSection,
      items: mergedItems,
    },
  };
}

export function toPersistableEnrollmentsContent(
  input: Partial<EnrollmentsPageContent> | null | undefined
): EnrollmentsPageContent {
  return hydrateStudioContent(input, DEFAULT_ENROLLMENTS_CONTENT);
}