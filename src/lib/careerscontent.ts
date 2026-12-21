
export interface CareersHeroContent {
  badge: string;
  headline: string;
  highlightText: string;
  locationTag: string;
  ctaLabel: string;
  snapshotSummary: string;
  description: string;
}

export interface CareersCultureItem {
  id: string;
  title: string;
  description: string;
}

export interface CareersRoleItem {
  id: string;
  code: string;
  title: string;
  department: string;
  location: string;
  type: string;
  summary: string;
}

export interface CareersProcessStep {
  id: string;
  step: string;
  title: string;
  description: string;
}

export interface CareersPageContentPayload {
  hero: CareersHeroContent;
  culture: CareersCultureItem[];
  roles: CareersRoleItem[];
  hiring: CareersProcessStep[];
}

export const DEFAULT_CAREERS_CONTENT: CareersPageContentPayload = {
  hero: {
    badge: "CAREERS AT SYNTHBIT",
    headline: "Build Meaningful Software",
    highlightText: "With Our Team",
    locationTag: "Butwal",
    ctaLabel: "View Open Roles",
    snapshotSummary: "Craft · Clarity · Mentorship",
    description:
      "Join engineers, designers, and problem-solvers in Butwal building modern web platforms, cloud systems, and data-driven products.",
  },
  culture: [
    {
      id: "cul-1",
      title: "Hands-On Production Impact",
      description:
        "Ship real features used by clients from your very first sprint with clear code reviews and ownership.",
    },
    {
      id: "cul-2",
      title: "Senior Engineering Mentorship",
      description:
        "Work closely with experienced developers who guide architecture, UI polish, and best practices daily.",
    },
    {
      id: "cul-3",
      title: "Modern Full-Stack Craft",
      description:
        "Build with React, Next.js, TypeScript, Tailwind CSS, Node.js, and cloud tools on clean codebases.",
    },
    {
      id: "cul-4",
      title: "Supportive & Collaborative Team",
      description:
        "Transparent communication, realistic timelines, and a welcoming studio environment in Butwal.",
    },
  ],
  roles: [
    {
      id: "frontend-developer",
      code: "SB-01",
      title: "Frontend Developer (React / Next.js)",
      department: "Engineering",
      location: "Butwal / Hybrid",
      type: "Full-Time",
      summary:
        "Build responsive, accessible, high-craft web interfaces using React, Next.js, TypeScript, and Tailwind CSS.",
    },
    {
      id: "fullstack-developer",
      code: "SB-02",
      title: "Full-Stack Web Developer",
      department: "Engineering",
      location: "Butwal / Hybrid",
      type: "Full-Time",
      summary:
        "Develop end-to-end web applications spanning modern frontends, Node.js APIs, and database architectures.",
    },
    {
      id: "ui-ux-designer",
      code: "SB-03",
      title: "UI/UX & Brand Designer",
      department: "Design",
      location: "Butwal / Hybrid",
      type: "Full-Time",
      summary:
        "Design intuitive user journeys, cohesive design systems, and crisp brand visuals for web and mobile products.",
    },
    {
      id: "software-intern",
      code: "SB-04",
      title: "Software Engineering Intern",
      department: "Internship",
      location: "Butwal (On-Site)",
      type: "Internship",
      summary:
        "Kickstart your engineering career working alongside senior mentors on real client codebases and UI systems.",
    },
  ],
  hiring: [
    {
      id: "step-1",
      step: "01",
      title: "Application & Portfolio Review",
      description:
        "Share your resume, GitHub, or portfolio. Our team reviews your past projects and practical skills carefully.",
    },
    {
      id: "step-2",
      step: "02",
      title: "Introductory Conversation",
      description:
        "A relaxed chat to learn about your background, career goals, and answer your questions about SynthBit.",
    },
    {
      id: "step-3",
      step: "03",
      title: "Practical Task & Tech Chat",
      description:
        "Complete a focused, real-world mini assignment and walk us through your decisions with our engineers.",
    },
    {
      id: "step-4",
      step: "04",
      title: "Final Offer & Onboarding",
      description:
        "Receive clear feedback, a transparent offer, and a structured onboarding plan for your first week.",
    },
  ],
};
