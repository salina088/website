export interface AboutFeatureItem {
  id: string;
  title: string;
  description: string;
  icon: "bulb" | "user" | "gear";
}

export interface CompanyGoalItem {
  id: string;
  title: string;
  description: string;
  icon: "target" | "eye";
}

export interface CoreValueItem {
  id: string;
  title: string;
  description: string;
  icon: "bulb" | "heart" | "shield" | "users";
}

export interface MilestoneItem {
  id: string;
  year: string;
  title: string;
  description: string;
}

export interface CultureItem {
  id: string;
  label: string;
  emoji: string;
}

export interface CtaAction {
  label: string;
  href: string;
}

export const aboutData = {
  hero: {
    badge: "ABOUT SYNTHBIT",
    lineOne: "Our Innovation",
    lineTwo: "Hub for",
    highlightLine: "Digital",
    lineFour: "Transformation.",
    description:
      "Syntbit Technology Pvt. Ltd. is a technology company delivering innovative IT services, custom software development, AI integration, and digital solutions that help businesses improve efficiency, grow, and adapt.",
    heroImage: "/images/about/Collaborate.jpg",
  },
  features: [
    {
      id: "innovation-first",
      title: "Innovation First",
      description: "We turn bold ideas into scalable technology solutions.",
      icon: "bulb",
    },
    {
      id: "client-focused",
      title: "Client Focused",
      description: "Your goals, success and satisfaction are our priority.",
      icon: "user",
    },
    {
      id: "end-to-end-solutions",
      title: "End-to-End Solutions",
      description: "From strategy to deployment, we've got you covered.",
      icon: "gear",
    },
  ] satisfies AboutFeatureItem[],
  overview: {
    badge: "WHO WE ARE",
    title: "Building Technology for a Smarter Tomorrow.",
    description:
      "Syntbit Technology Pvt. Ltd. is a team of passionate engineers, designers and problem-solvers, committed to building innovative and reliable digital solutions. We combine technology, creativity and strategy to help businesses achieve sustainable growth in a fast-changing world.",
    image: "/images/about/workspace.jpg",
  },
  goals: [
    {
      id: "mission",
      title: "Our Mission",
      description:
        "To deliver innovative, reliable and scalable technology solutions that create real value for our clients and communities.",
      icon: "target",
    },
    {
      id: "vision",
      title: "Our Vision",
      description:
        "To be a leading global technology partner, recognized for innovation, excellence and positive impact in the digital world.",
      icon: "eye",
    },
  ] satisfies CompanyGoalItem[],
  coreValues: {
    badge: "What Drives Us",
    title: "Our Core Values",
    subtitle: "The principles that guide everything we do and every decision we make.",
    items: [
      {
        id: "innovation",
        title: "Innovation",
        description:
          "We constantly push boundaries and embrace cutting-edge technologies to deliver exceptional solutions.",
        icon: "bulb",
      },
      {
        id: "integrity",
        title: "Integrity",
        description:
          "We operate with transparency, honesty, and ethical practices in all our relationships.",
        icon: "heart",
      },
      {
        id: "security",
        title: "Security",
        description:
          "We prioritize the protection of your data and systems with robust security measures.",
        icon: "shield",
      },
      {
        id: "collaboration",
        title: "Collaboration",
        description:
          "We work closely with clients as true partners, ensuring shared success at every step.",
        icon: "users",
        
      },
    ] satisfies CoreValueItem[],
  },
  milestones: {
    badge: "Our Journey",
    title: "Key Milestones",
    subtitle: "A timeline of our growth and achievements",
    items: [
      {
        id: "company-founded",
        year: "2024",
        title: "Company Founded",
        description:
          "Synthbit was established with a vision to transform digital experiences.",
      },
      {
        id: "first-major-client",
        year: "2025",
        title: "First Major Client",
        description:
          "Secured partnership with Fortune 500 company for digital transformation.",
      },
      {
        id: "global-expansion",
        year: "2025",
        title: "Global Expansion",
        description:
          "Opened offices in Europe and Asia to serve international clients.",
      },
      {
        id: "industry-recognition",
        year: "2025",
        title: "Industry Recognition",
        description:
          "Named 'Best Software Development Company' by Tech Weekly.",
      },
    ] satisfies MilestoneItem[],
  },
  culture: {
    badge: "Our Culture",
    titleStart: "Crafted by ",
    titleHighlight: "Builders",
    titleEnd: ", Built for What Comes Next",
    description:
      "At Syntbit, great software starts with an environment where builders feel trusted, inspired, and challenged. We blend deep engineering discipline with open collaboration to turn ambitious ideas into lasting digital products.",
    highlights: [
      { id: "excellence", emoji: "🏆", label: "Excellence in everything we do" },
      { id: "collaboration", emoji: "🤝", label: "Collaborative & supportive environment" },
      { id: "learning", emoji: "📚", label: "Continuous learning & growth" },
      { id: "mindset", emoji: "💡", label: "Innovation-driven mindset" },
    ] satisfies CultureItem[],
    images: {
      tall: {
        src: "/images/about/engineer.jpg",
        alt: "Syntbit engineers collaborating around laptops",
      },
      topRight: {
        src: "/images/about/product.jpg",
        alt: "Interactive product design and code review",
      },
      bottomRight: {
        src: "/images/about/dashboard.jpg",
        alt: "Real-time analytics and cloud architecture",
      },
    },
  },
  cta: {
    badge: "READY TO BUILD?",
    title: "Let's Transform Your Digital Presence Together.",
    description:
      "Partner with Syntbit Technology Pvt. Ltd. for custom software, AI integration, and scalable digital solutions tailored to your goals.",
    primaryButton: { label: "Start a Project →", href: "/contact" } satisfies CtaAction,
    secondaryButton: { label: "Explore Services", href: "/services" } satisfies CtaAction,
  },
};