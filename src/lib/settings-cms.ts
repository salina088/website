export interface WebsiteSettings {
  brand: {
    companyName: string;
    footerDescription: string;
    copyrightText: string;
  };
  contact: {
    email: string;
    phone: string;
    address: string;
    workingHours: string;
    googleMapsUrl: string;
  };
  socials: {
    facebook: string;
    instagram: string;
    tiktok: string;
  };
  seo: {
    defaultMetaTitle: string;
    defaultMetaDescription: string;
    ogImageUrl: string;
  };
}

export type SocialLinksCms = WebsiteSettings["socials"];

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  brand: {
    companyName: "SynthBit Group Pvt. Ltd.",
    footerDescription:
      "Building high-performance software, reliable cloud systems, and thoughtful brand visuals for growing businesses.",
    copyrightText: "© 2026 SynthBit Group Pvt. Ltd. All rights reserved.",
  },
  contact: {
    email: "info@synthbitgroup.com",
    phone: "+977 9857086391",
    address: "Butwal-06, Amarpath, Rupandehi, Nepal",
    workingHours: "Sunday - Friday: 10:00 AM - 6:00 PM",
    googleMapsUrl: "https://maps.google.com/?q=Butwal-06,Amarpath",
  },
  socials: {
    facebook: "",
    instagram: "https://www.instagram.com/synthbit",
    tiktok: "",
  },
  seo: {
    defaultMetaTitle:
      "SynthBit Group Pvt. Ltd. | Custom Software Engineered To Scale",
    defaultMetaDescription:
      "SynthBit builds dependable business applications, resilient cloud infrastructure, and clear visual identities tailored for ambitious teams.",
    ogImageUrl: "",
  },
};

export function sanitizeSocialUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

export function normalizeSocialLinks(
  raw?: Partial<SocialLinksCms> | null,
  fallback: SocialLinksCms = DEFAULT_WEBSITE_SETTINGS.socials
): SocialLinksCms {
  const obj = raw && typeof raw === "object" ? raw : {};

  return {
    facebook:
      "facebook" in obj
        ? sanitizeSocialUrl(obj.facebook)
        : sanitizeSocialUrl(fallback.facebook),
    instagram:
      "instagram" in obj
        ? sanitizeSocialUrl(obj.instagram)
        : sanitizeSocialUrl(fallback.instagram),
    tiktok:
      "tiktok" in obj
        ? sanitizeSocialUrl(obj.tiktok)
        : sanitizeSocialUrl(fallback.tiktok),
  };
}

export function mergeWebsiteSettings(
  partial?: Partial<WebsiteSettings> | null
): WebsiteSettings {
  return {
    brand: { ...DEFAULT_WEBSITE_SETTINGS.brand, ...(partial?.brand ?? {}) },
    contact: { ...DEFAULT_WEBSITE_SETTINGS.contact, ...(partial?.contact ?? {}) },
    socials: normalizeSocialLinks(partial?.socials, DEFAULT_WEBSITE_SETTINGS.socials),
    seo: { ...DEFAULT_WEBSITE_SETTINGS.seo, ...(partial?.seo ?? {}) },
  };
}