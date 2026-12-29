import { readCmsPayload } from "@/lib/cms-db";
import {
  servicesData,
  methodologySteps,
  pillarsData,
} from "@/data/servicesData";
import {
  buildDefaultCapabilities,
  buildDefaultDeliverables,
  buildDefaultIdealFor,
  normalizeServicesPagePayload,
  type ServiceItemCms,
  type ServicesPageCmsPayload,
} from "@/lib/services-cms";

export function slugifyService(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => (typeof entry === "string" ? entry.trim() : ""))
    .filter(Boolean);
}

const LEGACY_CAPABILITY_LINES = new Set([
  "clear milestones, regular progress updates, and clean handover.",
  "built to scale reliably as your organization grows.",
]);

const LEGACY_DELIVERABLE_LINES = new Set([
  "discovery & requirement blueprint",
  "custom implementation & setup",
  "testing, optimization & launch",
  "documentation & ongoing support",
]);

function isLegacyCapabilities(lines: string[]): boolean {
  if (lines.length === 0) return true;
  const normalized = lines.map((line) => line.toLowerCase());
  return normalized.every(
    (line) =>
      LEGACY_CAPABILITY_LINES.has(line) ||
      line.startsWith(
        "tailored workflows and architecture built specifically for"
      )
  );
}

function isLegacyDeliverables(lines: string[]): boolean {
  if (lines.length === 0) return true;
  const normalized = lines.map((line) => line.toLowerCase());
  return normalized.every((line) => LEGACY_DELIVERABLE_LINES.has(line));
}

export async function getServicesPageData(): Promise<ServicesPageCmsPayload> {
  const raw = await readCmsPayload<Record<string, unknown>>("services-page");

  const fallbackServices = servicesData as unknown as ServiceItemCms[];
  const normalized = normalizeServicesPagePayload(raw, {
    services: fallbackServices,
    methodologySteps,
    pillars: pillarsData,
  });

  const rawServices = Array.isArray(raw?.services)
    ? (raw.services as Array<Record<string, unknown>>)
    : [];

  const services: ServiceItemCms[] = normalized.services.map((svc, idx) => {
    const rawItem = rawServices[idx] ?? {};
    const fb = fallbackServices[idx] as
      | (ServiceItemCms & { highlights?: string[] })
      | undefined;

    const title = svc.title || fb?.title || `Service ${idx + 1}`;
    const rawCaps = cleanStringArray(rawItem.capabilities);
    const rawDels = cleanStringArray(rawItem.deliverables);
    const fbCaps = cleanStringArray(fb?.capabilities ?? fb?.highlights);
    const fbDels = cleanStringArray(fb?.deliverables);

    const candidateCaps =
      rawCaps.length > 0
        ? rawCaps
        : cleanStringArray(svc.capabilities).length > 0
          ? cleanStringArray(svc.capabilities)
          : fbCaps;

    const candidateDels =
      rawDels.length > 0
        ? rawDels
        : cleanStringArray(svc.deliverables).length > 0
          ? cleanStringArray(svc.deliverables)
          : fbDels;

    const capabilities = isLegacyCapabilities(candidateCaps)
      ? buildDefaultCapabilities(title)
      : candidateCaps;

    const deliverables = isLegacyDeliverables(candidateDels)
      ? buildDefaultDeliverables(title)
      : candidateDels;

    const idealFor =
      (typeof rawItem.idealFor === "string" && rawItem.idealFor.trim()) ||
      svc.idealFor ||
      fb?.idealFor ||
      buildDefaultIdealFor(title);

    return {
      ...svc,
      title,
      capabilities,
      deliverables,
      idealFor,
    };
  });

  return {
    ...normalized,
    services,
  };
}