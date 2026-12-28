import type { ServicesPageCmsPayload } from "../../../../lib/services-cms";

export interface ServiceDetailCmsFields {
  capabilities?: string[];
  deliverables?: string[];
  idealFor?: string;
}

export type EditableServiceItem = ServicesPageCmsPayload["services"][number] &
  ServiceDetailCmsFields;

export type ExtendedServicesCms = Omit<ServicesPageCmsPayload, "services"> & {
  services: EditableServiceItem[];
  cta: ServicesPageCmsPayload["cta"] & {
    eyebrow?: string;
    description?: string;
    buttonHref?: string;
  };
};

export const CMS_LABEL_CLS =
  "mb-1.5 block font-[family-name:var(--font-mono)] text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#0F3D66]";

export const CMS_INPUT_CLS =
  "w-full rounded-2xl border border-[#639CC5]/35 bg-white px-4 py-3 text-sm font-semibold text-[#03203D] placeholder:text-[#03203D]/55 transition duration-200 focus:border-[#03203D] focus:outline-none focus:ring-4 focus:ring-[#639CC5]/20";

export function slugifyServiceTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function toStringArray(val: unknown): string[] | undefined {
  if (!Array.isArray(val)) return undefined;
  return val
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean);
}

export function mergeServiceDetailFields(
  baseServices: ServicesPageCmsPayload["services"],
  rawPayload: unknown
): EditableServiceItem[] {
  const rawObj =
    rawPayload && typeof rawPayload === "object"
      ? (rawPayload as Record<string, unknown>)
      : {};
  const rawServices = Array.isArray(rawObj.services) ? rawObj.services : [];

  return baseServices.map((svc, idx) => {
    const byId = rawServices.find(
      (r) =>
        r &&
        typeof r === "object" &&
        typeof (r as { id?: unknown }).id === "string" &&
        (r as { id: string }).id === svc.id
    ) as Record<string, unknown> | undefined;
    const rawSvc = (byId ?? rawServices[idx] ?? {}) as Record<string, unknown>;

    const capabilities =
      toStringArray(rawSvc.capabilities) ?? toStringArray(rawSvc.highlights);
    const deliverables = toStringArray(rawSvc.deliverables);
    const idealFor =
      typeof rawSvc.idealFor === "string" ? rawSvc.idealFor : undefined;

    return {
      ...svc,
      ...(capabilities !== undefined ? { capabilities } : {}),
      ...(deliverables !== undefined ? { deliverables } : {}),
      ...(idealFor !== undefined ? { idealFor } : {}),
    };
  });
}