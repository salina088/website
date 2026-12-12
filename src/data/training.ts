export interface InternshipFeature {
  code: string;
  title: string;
  description: string;
  tag: string;
}

export interface TeamQuote {
  id: string;
  name: string;
  role: string;
  track: string;
  quote: string;
}

export const trainingData = {
  hero: {
    badge: "Training & Mentorship",
    titlePrefix: "Practical",
    titleHighlight: "Engineering",
    titleSuffix: "Training Built for Real Teams.",
    description:
      "Hands-on technical tracks, guided code reviews, and real-world project workflows designed to move learners from fundamentals to production-ready habits.",
    primaryCta: { label: "Explore Internship Tracks", href: "#internship-features" },
    secondaryCta: { label: "Hear From Our Team", href: "#what-our-team-says" },
    highlights: [
      { label: "Live Mentor Feedback", value: "Weekly" },
      { label: "Real Project Sprints", value: "100%" },
      { label: "Portfolio & Code Reviews", value: "Included" },
    ],
  },

  showcase: {
    kicker: "[ Learning Studio ]",
    title: "Structured Practice Over Passive Lectures",
    description:
      "Every cohort pairs focused technical modules with collaborative debugging, architecture walkthroughs, and structured progress check-ins.",
    imageSrc: "/images/about/Collaborate.jpg",
    imageAlt: "Mentors and trainees collaborating around laptops",
    pillars: [
      {
        num: "A",
        label: "Guided Code Walkthroughs",
        detail: "Read, refactor, and ship real features instead of isolated toy scripts.",
      },
      {
        num: "B",
        label: "Clear Milestone Checkpoints",
        detail: "Track weekly deliverables, UI polish, and Git workflow discipline.",
      },
      {
        num: "C",
        label: "Direct Senior Guidance",
        detail: "Ask questions early, unblock faster, and build strong engineering habits.",
      },
    ],
  },

  internship: {
    badge: "Internship Program",
    title: "Internship Program Features",
    subtitle:
      "What interns experience when working alongside active engineering and product teams",
    features: [
      {
        code: "01",
        title: "Real Production Workflows",
        description:
          "Work with Git branches, pull requests, task boards, and structured daily updates just like a real software team.",
        tag: "Workflow",
      },
      {
        code: "02",
        title: "Dedicated Mentor Support",
        description:
          "Receive practical feedback on code structure, UI layout, debugging steps, and technical trade-offs.",
        tag: "Mentorship",
      },
      {
        code: "03",
        title: "Modern Web & App Stack",
        description:
          "Build hands-on experience with component-driven interfaces, APIs, databases, and clean state handling.",
        tag: "Tech Stack",
      },
      {
        code: "04",
        title: "UI & UX Attention to Detail",
        description:
          "Learn responsive layouts, spacing systems, visual hierarchy, and consistent design tokens across pages.",
        tag: "Design Craft",
      },
      {
        code: "05",
        title: "Structured Problem Solving",
        description:
          "Break complex features into smaller steps, isolate bugs methodically, and verify edge cases.",
        tag: "Engineering",
      },
      {
        code: "06",
        title: "Team Communication & Demos",
        description:
          "Practice presenting progress clearly, documenting features, and collaborating smoothly with teammates.",
        tag: "Collaboration",
      },
    ] satisfies InternshipFeature[],
  },

  testimonials: {
    badge: "People & Culture",
    title: "What Our Team Says",
    subtitle:
      "Perspectives from builders and mentors on learning, shipping, and growing together",
    quotes: [
      {
        id: "member-1",
        name: "Rohan Shrestha",
        role: "Frontend Engineer",
        track: "Web & UI Track",
        quote:
          "Moving from tutorials to real component architecture taught me how to structure clean layouts, handle edge cases, and write code other developers can easily read.",
      },
      {
        id: "member-2",
        name: "Anisha Gurung",
        role: "Full-Stack Developer",
        track: "Applied Systems Track",
        quote:
          "Having clear daily check-ins and honest feedback on pull requests made a huge difference—I learned how to debug faster and ship features with confidence.",
      },
      {
        id: "member-3",
        name: "Bikash Thapa",
        role: "Senior Technical Mentor",
        track: "Code Review & Architecture",
        quote:
          "The best growth happens when trainees own a feature end-to-end, ask sharp questions, and iterate until both the logic and the interface feel solid.",
      },
    ] satisfies TeamQuote[],
  },
};