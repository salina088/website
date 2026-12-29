export interface ServiceItemCms {
  id: string;
  title: string;
  description: string;
  image: string;
  capabilities?: string[];
  deliverables?: string[];
  idealFor?: string;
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

export interface ServiceDetailLabelsCms {
  capabilitiesEyebrow: string;
  capabilitiesHeading: string;
  deliverablesEyebrow: string;
  deliverablesHeading: string;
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
  detailLabels: ServiceDetailLabelsCms;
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

export interface ServiceTopicPreset {
  matchers: string[];
  capabilities: string[];
  deliverables: string[];
  idealFor: string;
}

export const DEFAULT_DETAIL_LABELS: ServiceDetailLabelsCms = {
  capabilitiesEyebrow: "What You Get",
  capabilitiesHeading: "Key Capabilities & Value",
  deliverablesEyebrow: "Execution Scope",
  deliverablesHeading: "Standard Deliverables",
};

export const SERVICE_TOPIC_PRESETS: ServiceTopicPreset[] = [
  {
    matchers: ["data", "analytics", "business analytics", "bi", "warehouse"],
    idealFor: "Teams turning raw sales, ops, or ERP logs into live decisions",
    capabilities: [
      "Unified ingestion pipelines across SQL, CRM, spreadsheets, and event streams",
      "Executive KPI dashboards with drill-downs, cohort retention, and margin views",
      "Automated anomaly alerts and governed metric definitions across departments",
    ],
    deliverables: [
      "Source Audit & Star-Schema ERD",
      "Scheduled ETL Jobs & Metric Dictionary",
      "Interactive BI Dashboards & Alert Rules",
      "Refresh Runbook & Team Handover Session",
    ],
  },
  {
    matchers: ["it consulting", "maintenance", "support", "helpdesk"],
    idealFor: "Organizations needing steady uptime, patch hygiene, and fast local care",
    capabilities: [
      "Preventive workstation, server, and network audits before outages hit",
      "Verified automated backups with tested restore windows and RTO targets",
      "Direct escalation support with clear root-cause notes instead of ticket loops",
    ],
    deliverables: [
      "Infrastructure & Bottleneck Assessment",
      "Patch, Backup & Access Hardening Plan",
      "Uptime Monitoring & Escalation Matrix",
      "Monthly Health Logs & Maintenance Summary",
    ],
  },
  {
    matchers: ["graphic", "design", "branding", "brand", "ui", "ux"],
    idealFor: "Brands building a recognizable identity and cohesive digital/print assets",
    capabilities: [
      "Distinctive visual systems with typography scales, color tokens, and layout rules",
      "Reusable Figma component kits aligned with frontend engineering constraints",
      "Campaign, pitch, and packaging visuals that stay sharp across every screen",
    ],
    deliverables: [
      "Brand Direction Boards & Primary/Secondary Marks",
      "Design Tokens, Typography & Component Library",
      "Responsive UI Specs & Developer Handoff Kit",
      "Print-Ready CMYK & Web Vector Asset Pack",
    ],
  },
  {
    matchers: ["cloud", "devops", "infra", "kubernetes", "docker"],
    idealFor: "Product teams shipping frequent releases with zero-downtime targets",
    capabilities: [
      "Automated CI/CD pipelines with preview builds, checks, and instant rollbacks",
      "Right-sized cloud topologies with edge caching, WAF rules, and least-privilege IAM",
      "Centralized logs, tracing, and cost guardrails to prevent surprise bills",
    ],
    deliverables: [
      "Target Cloud Topology & Env Matrix",
      "CI/CD Workflows & Infrastructure-as-Code",
      "Alerting Thresholds, Dashboards & Failover Drill",
      "Secret Rotation & Deployment Runbook",
    ],
  },
  {
    matchers: ["ai", "machine learning", "ml", "automation", "llm", "agent"],
    idealFor: "Teams automating document triage, support workflows, or internal search",
    capabilities: [
      "Grounded RAG and tool-calling pipelines wired to your approved knowledge base",
      "Eval suites measuring accuracy, hallucination rate, latency, and token cost",
      "Human-in-the-loop approvals, PII redaction, and deterministic fallbacks",
    ],
    deliverables: [
      "Use-Case Scope, Eval Dataset & Latency Budget",
      "Pipeline Architecture, Prompts & Schemas",
      "Guardrails, Audit Logging & Fallback Tests",
      "Cost Telemetry Report & Model Ops Guide",
    ],
  },
  {
    matchers: ["web", "app", "software", "full-stack", "portal", "cms"],
    idealFor: "Businesses launching customer portals, SaaS MVPs, or admin consoles",
    capabilities: [
      "Type-safe Next.js / API architecture with fast SSR, caching, and SEO hygiene",
      "Role-based auth, strict Zod/schema validation, and clean audit trails",
      "Modular UI primitives engineered for long-term feature velocity",
    ],
    deliverables: [
      "System Architecture, API Contract & Auth Flow",
      "Production Frontend, Backend & DB Modules",
      "E2E Smoke Tests, Lighthouse & Security Pass",
      "Repo Docs, Env Setup & Release Walkthrough",
    ],
  },
  {
    matchers: ["security", "cyber", "compliance", "audit"],
    idealFor: "Teams hardening auth, APIs, and customer data before scale or audits",
    capabilities: [
      "Threat modeling across auth flows, webhooks, storage buckets, and admin routes",
      "Dependency, secret-scan, and misconfiguration remediation with verification",
      "Practical incident response checklists your on-call team can actually run",
    ],
    deliverables: [
      "Prioritized Vulnerability & Risk Matrix",
      "Remediation PRs & Config Hardening Spec",
      "Retest Verification & Sign-Off Notes",
      "Incident Triage & Access Review Playbook",
    ],
  },
];

function findPreset(title: string): ServiceTopicPreset | undefined {
  const hay = title.toLowerCase();
  return SERVICE_TOPIC_PRESETS.find((preset) =>
    preset.matchers.some((token) => hay.includes(token))
  );
}

export function buildDefaultCapabilities(title: string): string[] {
  const preset = findPreset(title);
  if (preset) return [...preset.capabilities];

  const clean = title.trim() || "this engagement";
  return [
    `Custom operational workflows mapped to how ${clean} runs day to day`,
    "Measurable SLA targets, clean data contracts, and zero black-box lock-in",
    "Structured handover with live walkthroughs so internal staff stay self-sufficient",
  ];
}

export function buildDefaultDeliverables(title = ""): string[] {
  const preset = findPreset(title);
  if (preset) return [...preset.deliverables];

  return [
    "Scope Blueprint, Milestones & Acceptance Criteria",
    "Core Build, Integrations & Admin Controls",
    "QA Verification, Performance Tuning & Cutover",
    "Handover Package, Docs & Post-Launch Support",
  ];
}

export function buildDefaultIdealFor(title: string): string {
  const preset = findPreset(title);
  if (preset) return preset.idealFor;
  return `Organizations scaling ${title.trim() || "operations"} with predictable quality`;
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
  detailLabels: { ...DEFAULT_DETAIL_LABELS },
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

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter(Boolean);
}

export function normalizeServicesPagePayload(
  raw: unknown,
  fallback?: Partial<{
    services: ServiceItemCms[];
    methodologySteps: MethodologyStepCms[];
    pillars: PillarItemCms[];
    detailLabels: Partial<ServiceDetailLabelsCms>;
  }>
): ServicesPageCmsPayload {
  const obj =
    raw && typeof raw === "object"
      ? (raw as Partial<ServicesPageCmsPayload>)
      : {};

  const fallbackServices = fallback?.services ?? DEFAULT_SERVICES_PAGE.services;
  const fallbackMethodology =
    fallback?.methodologySteps ?? DEFAULT_SERVICES_PAGE.methodologySteps;
  const fallbackPillars = fallback?.pillars ?? DEFAULT_SERVICES_PAGE.pillars;

  const services: ServiceItemCms[] =
    Array.isArray(obj.services) && obj.services.length > 0
      ? obj.services.map((s, i) => {
          const fb = fallbackServices[i];
          const title = String(s?.title ?? fb?.title ?? "").trim();
          const capabilities = cleanStringArray(s?.capabilities);
          const deliverables = cleanStringArray(s?.deliverables);
          const idealFor =
            typeof s?.idealFor === "string" && s.idealFor.trim()
              ? s.idealFor.trim()
              : fb?.idealFor || buildDefaultIdealFor(title);

          return {
            id: String(s?.id || fb?.id || `service-${i + 1}`).trim(),
            title,
            description: String(s?.description ?? fb?.description ?? "").trim(),
            image: String(s?.image ?? fb?.image ?? "").trim(),
            capabilities:
              capabilities.length > 0
                ? capabilities
                : cleanStringArray(fb?.capabilities).length > 0
                  ? cleanStringArray(fb?.capabilities)
                  : buildDefaultCapabilities(title),
            deliverables:
              deliverables.length > 0
                ? deliverables
                : cleanStringArray(fb?.deliverables).length > 0
                  ? cleanStringArray(fb?.deliverables)
                  : buildDefaultDeliverables(title),
            ...(idealFor ? { idealFor } : {}),
          };
        })
      : fallbackServices.map((fb, i) => {
          const title = String(fb?.title ?? "").trim();
          const idealFor = fb?.idealFor || buildDefaultIdealFor(title);
          return {
            id: String(fb?.id || `service-${i + 1}`).trim(),
            title,
            description: String(fb?.description ?? "").trim(),
            image: String(fb?.image ?? "").trim(),
            capabilities:
              cleanStringArray(fb?.capabilities).length > 0
                ? cleanStringArray(fb?.capabilities)
                : buildDefaultCapabilities(title),
            deliverables:
              cleanStringArray(fb?.deliverables).length > 0
                ? cleanStringArray(fb?.deliverables)
                : buildDefaultDeliverables(title),
            ...(idealFor ? { idealFor } : {}),
          };
        });

  const methodologySteps =
    Array.isArray(obj.methodologySteps) && obj.methodologySteps.length > 0
      ? obj.methodologySteps.map((m, i) => {
          const rawStep = m as unknown as {
            step?: string;
            phase?: string;
            title?: string;
            name?: string;
            deliverable?: string;
            summary?: string;
          };
          return {
            step: String(
              rawStep?.step || String(i + 1).padStart(2, "0")
            ).trim(),
            phase: String(
              rawStep?.phase ?? rawStep?.title ?? rawStep?.name ?? ""
            ).trim(),
            deliverable: String(rawStep?.deliverable || "").trim(),
            summary: String(rawStep?.summary || "").trim(),
          };
        })
      : fallbackMethodology;

  const pillars =
    Array.isArray(obj.pillars) && obj.pillars.length > 0
      ? obj.pillars.map((p, i) => ({
          code: String(p?.code || String(i + 1).padStart(2, "0")).trim(),
          tag: String(p?.tag || "").trim(),
          title: String(p?.title || "").trim(),
          detail: String(p?.detail || "").trim(),
        }))
      : fallbackPillars;

  const detailLabels: ServiceDetailLabelsCms = {
    ...DEFAULT_DETAIL_LABELS,
    ...(fallback?.detailLabels || {}),
    ...(obj.detailLabels || {}),
  };

  return {
    hero: { ...DEFAULT_SERVICES_PAGE.hero, ...(obj.hero || {}) },
    deliverHeader: {
      ...DEFAULT_SERVICES_PAGE.deliverHeader,
      ...(obj.deliverHeader || {}),
    },
    services,
    detailLabels,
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