export interface StartProjectCmsPayload {
  badge: string;
  title: string;
  subtitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  serviceLabel: string;
  services: string[];
  budgetLabel: string;
  budgets: string[];
  detailsLabel: string;
  detailsPlaceholder: string;
  minDetailsChars: number;
  submitLabel: string;
  submittingLabel: string;
  successMessage: string;
}

export const DEFAULT_START_PROJECT_CMS: StartProjectCmsPayload = {
  badge: "Start a Project",
  title: "Let's Build Something Scalable Together",
  subtitle:
    "Share your project requirements, timeline, and goals—our engineering team will get back to you.",
  fullNameLabel: "Full Name *",
  fullNamePlaceholder: "Salina Shrestha",
  emailLabel: "Work Email *",
  emailPlaceholder: "you@company.com",
  serviceLabel: "Service Needed *",
  services: [
    "Web Development",
    "Mobile App Development",
    "UI/UX Design",
    "Digital Marketing",
    "Others",
  ],
  budgetLabel: "Estimated Budget *",
  budgets: [
    "NPR 5,000 - 10,000",
    "NPR 10,000 - 25,000",
    "NPR 25,000 - 50,000",
    "NPR 50,000+",
    "Not Sure Yet",
  ],
  detailsLabel: "Project Details *",
  detailsPlaceholder:
    "Describe your project goals, features, and expected timeline (at least 20 characters)...",
  minDetailsChars: 20,
  submitLabel: "Submit Project Inquiry",
  submittingLabel: "Submitting...",
  successMessage: "Project inquiry submitted successfully!",
};

function cleanStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback];
  const cleaned = value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : [...fallback];
}

export function mergeStartProjectCms(raw: unknown): StartProjectCmsPayload {
  const obj =
    raw && typeof raw === "object"
      ? (raw as Partial<StartProjectCmsPayload>)
      : {};

  const minChars =
    typeof obj.minDetailsChars === "number" && Number.isFinite(obj.minDetailsChars)
      ? Math.max(1, Math.floor(obj.minDetailsChars))
      : DEFAULT_START_PROJECT_CMS.minDetailsChars;

  return {
    badge:
      typeof obj.badge === "string" && obj.badge.trim()
        ? obj.badge.trim()
        : DEFAULT_START_PROJECT_CMS.badge,
    title:
      typeof obj.title === "string" && obj.title.trim()
        ? obj.title.trim()
        : DEFAULT_START_PROJECT_CMS.title,
    subtitle:
      typeof obj.subtitle === "string" && obj.subtitle.trim()
        ? obj.subtitle.trim()
        : DEFAULT_START_PROJECT_CMS.subtitle,
    fullNameLabel:
      typeof obj.fullNameLabel === "string" && obj.fullNameLabel.trim()
        ? obj.fullNameLabel.trim()
        : DEFAULT_START_PROJECT_CMS.fullNameLabel,
    fullNamePlaceholder:
      typeof obj.fullNamePlaceholder === "string"
        ? obj.fullNamePlaceholder
        : DEFAULT_START_PROJECT_CMS.fullNamePlaceholder,
    emailLabel:
      typeof obj.emailLabel === "string" && obj.emailLabel.trim()
        ? obj.emailLabel.trim()
        : DEFAULT_START_PROJECT_CMS.emailLabel,
    emailPlaceholder:
      typeof obj.emailPlaceholder === "string"
        ? obj.emailPlaceholder
        : DEFAULT_START_PROJECT_CMS.emailPlaceholder,
    serviceLabel:
      typeof obj.serviceLabel === "string" && obj.serviceLabel.trim()
        ? obj.serviceLabel.trim()
        : DEFAULT_START_PROJECT_CMS.serviceLabel,
    services: cleanStringArray(obj.services, DEFAULT_START_PROJECT_CMS.services),
    budgetLabel:
      typeof obj.budgetLabel === "string" && obj.budgetLabel.trim()
        ? obj.budgetLabel.trim()
        : DEFAULT_START_PROJECT_CMS.budgetLabel,
    budgets: cleanStringArray(obj.budgets, DEFAULT_START_PROJECT_CMS.budgets),
    detailsLabel:
      typeof obj.detailsLabel === "string" && obj.detailsLabel.trim()
        ? obj.detailsLabel.trim()
        : DEFAULT_START_PROJECT_CMS.detailsLabel,
    detailsPlaceholder:
      typeof obj.detailsPlaceholder === "string"
        ? obj.detailsPlaceholder
        : DEFAULT_START_PROJECT_CMS.detailsPlaceholder,
    minDetailsChars: minChars,
    submitLabel:
      typeof obj.submitLabel === "string" && obj.submitLabel.trim()
        ? obj.submitLabel.trim()
        : DEFAULT_START_PROJECT_CMS.submitLabel,
    submittingLabel:
      typeof obj.submittingLabel === "string" && obj.submittingLabel.trim()
        ? obj.submittingLabel.trim()
        : DEFAULT_START_PROJECT_CMS.submittingLabel,
    successMessage:
      typeof obj.successMessage === "string" && obj.successMessage.trim()
        ? obj.successMessage.trim()
        : DEFAULT_START_PROJECT_CMS.successMessage,
  };
}