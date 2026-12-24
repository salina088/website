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
    linkedin: string;
  };
  seo: {
    defaultMetaTitle: string;
    defaultMetaDescription: string;
    ogImageUrl: string;
  };
}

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
    instagram: "",
    tiktok: "",
    linkedin: "",
  },
  seo: {
    defaultMetaTitle:
      "SynthBit Group Pvt. Ltd. | Custom Software Engineered To Scale",
    defaultMetaDescription:
      "SynthBit builds dependable business applications, resilient cloud infrastructure, and clear visual identities tailored for ambitious teams.",
    ogImageUrl: "",
  },
};

export function mergeWebsiteSettings(
  partial?: Partial<WebsiteSettings> | null
): WebsiteSettings {
  return {
    brand: { ...DEFAULT_WEBSITE_SETTINGS.brand, ...(partial?.brand ?? {}) },
    contact: { ...DEFAULT_WEBSITE_SETTINGS.contact, ...(partial?.contact ?? {}) },
    socials: { ...DEFAULT_WEBSITE_SETTINGS.socials, ...(partial?.socials ?? {}) },
    seo: { ...DEFAULT_WEBSITE_SETTINGS.seo, ...(partial?.seo ?? {}) },
  };
}