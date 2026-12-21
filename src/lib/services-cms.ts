export interface ServiceItemCms {
  id: string;
  title: string;
  description: string;
  image: string;
}

export interface MethodologyStepCms {
  step: string;
  phase: string;
  deliverable: string;
  summary: string;
}

export interface PillarItemCms {
  code: string;
  tag: string;
  title: string;
  detail: string;
}

export interface ServicesPageCmsPayload {
  hero: {
    headlineTop: string;
    headlineBottom: string;
    leadDescription: string;
  };
  deliverHeader: {
    eyebrow: string;
    headingTop: string;
    headingAccent: string;
    subtitle: string;
  };
  services: ServiceItemCms[];
  methodologyHeader: {
    eyebrow: string;
    headingTop: string;
    headingAccent: string;
    subtitle: string;
  };
  methodologySteps: MethodologyStepCms[];
  pillarsHeader: {
    eyebrow: string;
    headingTop: string;
    headingAccent: string;
    subtitle: string;
  };
  pillars: PillarItemCms[];
  closingQuote: string;
  cta: {
    eyebrow: string;
    headingTop: string;
    headingAccent: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
  };
}

export const DEFAULT_SERVICES_PAGE: ServicesPageCmsPayload = {
  hero: {
    headlineTop: "Services Crafted",
    headlineBottom: "For Lasting Impact",
    leadDescription:
      "We turn ambitious ideas into meaningful digital experiences through thoughtful design, intelligent technology, and purposeful innovation.",
  },
  deliverHeader: {
    eyebrow: "What We Do",
    headingTop: "What We",
    headingAccent: "Deliver.",
    subtitle:
      "We turn ambitious ideas into meaningful digital experiences through thoughtful design, intelligent technology, and purposeful innovation.",
  },
  services: [],
  methodologyHeader: {
    eyebrow: "Our Methodology",
    headingTop: "How We Bring",
    headingAccent: "Ideas to Life.",
    subtitle: "A proven, transparent process that delivers results.",
  },
  methodologySteps: [],
  pillarsHeader: {
    eyebrow: "The SynthBit Edge",
    headingTop: "What Makes Us",
    headingAccent: "Different.",
    subtitle:
      "We combine technical excellence with business acumen to deliver solutions that drive real results.",
  },
  pillars: [],
  closingQuote: "Thoughtfully created. Intentionally delivered.",
  cta: {
    eyebrow: "✦ Build With Intent",
    headingTop: "Got an Idea Worth",
    headingAccent: "Scaling?",
    description:
      "Tell us what you're building and we'll map out the right architecture, design, and roadmap to get it moving.",
    buttonLabel: "Start Your Project",
    buttonHref: "/start-project",
  },
};

export function normalizeServicesPagePayload(
  raw: unknown,
  fallback: {
    services: ServiceItemCms[];
    methodologySteps: MethodologyStepCms[];
    pillars: PillarItemCms[];
  }
): ServicesPageCmsPayload {
  const obj =
    raw && typeof raw === "object"
      ? (raw as Partial<ServicesPageCmsPayload>)
      : {};

  const services =
    Array.isArray(obj.services) && obj.services.length > 0
      ? obj.services.map((s, i) => ({
          id: String(s?.id || `service-${i + 1}`).trim(),
          title: String(s?.title || "").trim(),
          description: String(s?.description || "").trim(),
          image: String(s?.image || "").trim(),
        }))
      : fallback.services;

  const methodologySteps =
    Array.isArray(obj.methodologySteps) && obj.methodologySteps.length > 0
      ? obj.methodologySteps.map((m, i) => ({
          step: String(m?.step || String(i + 1).padStart(2, "0")).trim(),
          phase: String(m?.phase || "").trim(),
          deliverable: String(m?.deliverable || "").trim(),
          summary: String(m?.summary || "").trim(),
        }))
      : fallback.methodologySteps;

  const pillars =
    Array.isArray(obj.pillars) && obj.pillars.length > 0
      ? obj.pillars.map((p, i) => ({
          code: String(p?.code || String(i + 1).padStart(2, "0")).trim(),
          tag: String(p?.tag || "").trim(),
          title: String(p?.title || "").trim(),
          detail: String(p?.detail || "").trim(),
        }))
      : fallback.pillars;

  return {
    hero: { ...DEFAULT_SERVICES_PAGE.hero, ...(obj.hero || {}) },
    deliverHeader: {
      ...DEFAULT_SERVICES_PAGE.deliverHeader,
      ...(obj.deliverHeader || {}),
    },
    services,
    methodologyHeader: {
      ...DEFAULT_SERVICES_PAGE.methodologyHeader,
      ...(obj.methodologyHeader || {}),
    },
    methodologySteps,
    pillarsHeader: {
      ...DEFAULT_SERVICES_PAGE.pillarsHeader,
      ...(obj.pillarsHeader || {}),
    },
    pillars,
    closingQuote:
      typeof obj.closingQuote === "string" && obj.closingQuote.trim()
        ? obj.closingQuote
        : DEFAULT_SERVICES_PAGE.closingQuote,
    cta: { ...DEFAULT_SERVICES_PAGE.cta, ...(obj.cta || {}) },
  };
}