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

export const aboutData = {
  hero: {
    badge: "ABOUT SYNTHBIT",
    lineOne: "Your Strategic",
    lineTwo: "Partner in",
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
    image: "/images/about-workspace.jpg",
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
};