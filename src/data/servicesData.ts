export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image: string;
}

export type ServiceDescriptionItem = Pick<
  ServiceItem,
  "id" | "title" | "description"
>;

export interface ServiceCapability extends ServiceItem {
  slug: string;
  tags: string[];
  imageSrc?: string;
  imageAlt?: string;
}

export const servicesData: ServiceItem[] = [
  {
    id: "01",
    title: "Data Analytics & Business Intelligence",
    description:
      "We help teams make clear decisions with clean data organization, reporting, and visual insights.",
    image: "/images/data.jpg",
  },
  {
    id: "02",
    title: "IT Consulting & Maintenance Support",
    description:
      "We support your systems so your applications stay updated, steady, and easy to run every day.",
    image: "/images/It.jpg",
  },
  {
    id: "03",
    title: "Graphic Design & Branding Solutions",
    description:
      "We shape clean visual identities and brand assets that fit your business style and stand out naturally.",
    image: "/images/design.jpg",
  },
  {
    id: "04",
    title: "Cloud Computing & DevOps Solutions",
    description:
      "We set up smooth deployments and reliable cloud setups so your apps stay fast and available.",
    image: "/images/devop.jpg",
  },
  {
    id: "05",
    title: "AI & Machine Learning (AI/ML)",
    description:
      "We build practical AI and smart automation features that solve real problems in everyday workflows.",
    image: "/images/services/ai.jpg",
  },
  {
    id: "06",
    title: "Content Management System (CMS)",
    description:
      "We create easy-to-use content tools so your team can update text, pages, and media without hassle.",
    image: "/images/services/cms.jpg",
  },
  {
    id: "07",
    title: "Digital Marketing",
    description:
      "We plan focused digital campaigns and growth strategies that reach the right people.",
    image: "/images/services/digital.jpg",
  },
  {
    id: "08",
    title: "Software Development",
    description:
      "We build custom web and business software tailored to how your team actually works.",
    image: "/images/services/software.jpg",
  },
  {
    id: "09",
    title: "Mobile Application Development",
    description:
      "We create smooth, responsive mobile apps designed for a great user experience on phones.",
    image: "/images/services/mobile.jpg",
  },
];
export interface MethodologyStep {
  step: string;
  phase: string;
  summary: string;
  deliverable: string;
}

export const methodologySteps: MethodologyStep[] = [
  {
    step: "01",
    phase: "Discover & Align",
    summary:
      "We map goals, user flows, technical constraints, and real bottlenecks upfront so every decision starts with clear purpose rather than guesswork.",
    deliverable: "Scope Blueprint & Priority Roadmap",
  },
  {
    step: "02",
    phase: "Architect & Prototype",
    summary:
      "We shape clean system structure, visual direction, and interactive flows early—letting you see and test how pieces fit before heavy engineering begins.",
    deliverable: "System Architecture & Visual Direction",
  },
  {
    step: "03",
    phase: "Build & Refine",
    summary:
      "We engineer in focused increments with transparent progress, sharp UI craft, and continuous feedback loops so quality stays high at every release.",
    deliverable: "Production Code & Tested Releases",
  },
  {
    step: "04",
    phase: "Launch & Evolve",
    summary:
      "We deploy smoothly, monitor real-world performance, and stay ready to optimize and scale alongside your team as demand grows.",
    deliverable: "Live Rollout & Ongoing Care",
  },
];
export interface TechItem {
  name: string;
  category: "Frontend & UI" | "Backend & Data" | "Cloud & DevOps";
  note: string;
}

export const techStackData: TechItem[] = [
  { name: "React", category: "Frontend & UI", note: "Component-driven interfaces" },
  { name: "Next.js", category: "Frontend & UI", note: "Full-stack web & SSR" },
  { name: "TypeScript", category: "Frontend & UI", note: "Type-safe architecture" },
  { name: "Tailwind", category: "Frontend & UI", note: "Precision utility styling" },
  { name: "Figma", category: "Frontend & UI", note: "Design systems & prototypes" },
  { name: "Node.js", category: "Backend & Data", note: "Fast runtime & APIs" },
  { name: "Python", category: "Backend & Data", note: "Automation, data & AI/ML" },
  { name: "MongoDB", category: "Backend & Data", note: "Flexible document stores" },
  { name: "PostgreSQL", category: "Backend & Data", note: "Relational data reliability" },
  { name: "AWS", category: "Cloud & DevOps", note: "Scalable cloud infrastructure" },
  { name: "Docker", category: "Cloud & DevOps", note: "Consistent containers" },
  { name: "Kubernetes", category: "Cloud & DevOps", note: "Automated orchestration" },
];
export interface PillarItem {
  code: string;
  title: string;
  tag: string;
  detail: string;
}


  export interface PillarItem {
  code: string;
  title: string;
  tag: string;
  detail: string;
}

export const pillarsData: PillarItem[] = [
  {
    code: "01",
    title: "Enterprise-Grade Security",
    tag: "Protected By Design",
    detail:
      "Bank-level encryption and security best practices built into every solution.",
  },
  {
    code: "02",
    title: "Lightning Fast Performance",
    tag: "Speed & Scale",
    detail:
      "Optimized code and infrastructure for maximum speed and efficiency.",
  },
  {
    code: "03",
    title: "Dedicated Support Team",
    tag: "Always On Call",
    detail:
      "24/7 support from experts who know your project inside out.",
  },
];
export interface MasterTechItem {
  id: string;
  name: string;
  domain: string;
}

export const masterTechList: MasterTechItem[] = [
  { id: "01", name: "React", domain: "Frontend & UI" },
  { id: "02", name: "Next.js", domain: "Web & Full-Stack" },
  { id: "03", name: "Node.js", domain: "Backend & APIs" },
  { id: "04", name: "Python", domain: "Automation & AI" },
  { id: "05", name: "AWS", domain: "Cloud Infrastructure" },
  { id: "06", name: "Docker", domain: "Containerization" },
  { id: "07", name: "Kubernetes", domain: "Cluster Orchestration" },
  { id: "08", name: "MongoDB", domain: "Document Database" },
  { id: "09", name: "PostgreSQL", domain: "Relational Database" },
  { id: "10", name: "TypeScript", domain: "Typed Engineering" },
  { id: "11", name: "Tailwind", domain: "Utility Styling" },
  { id: "12", name: "Figma", domain: "Interface & Design" },
];