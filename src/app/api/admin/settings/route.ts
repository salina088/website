import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { readCmsPayload, writeCmsPayload } from "@/lib/cms-db";
import {
  mergeWebsiteSettings,
  type WebsiteSettings,
} from "@/lib/settings-cms";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

function sanitizeUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizeSettingsPayload(raw: unknown): Partial<WebsiteSettings> {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const brand = (input.brand && typeof input.brand === "object"
    ? input.brand
    : {}) as Record<string, unknown>;
  const contact = (input.contact && typeof input.contact === "object"
    ? input.contact
    : {}) as Record<string, unknown>;
  const socials = (input.socials && typeof input.socials === "object"
    ? input.socials
    : {}) as Record<string, unknown>;
  const seo = (input.seo && typeof input.seo === "object"
    ? input.seo
    : {}) as Record<string, unknown>;

  return {
    brand: {
      companyName: sanitizeText(brand.companyName, 160),
      footerDescription: sanitizeText(brand.footerDescription, 600),
      copyrightText: sanitizeText(brand.copyrightText, 200),
    },
    contact: {
      email: sanitizeText(contact.email, 160),
      phone: sanitizeText(contact.phone, 60),
      address: sanitizeText(contact.address, 300),
      workingHours: sanitizeText(contact.workingHours, 160),
      googleMapsUrl: sanitizeUrl(contact.googleMapsUrl),
    },
    socials: {
      facebook: sanitizeUrl(socials.facebook),
      instagram: sanitizeUrl(socials.instagram),
      tiktok: sanitizeUrl(socials.tiktok),
      linkedin: sanitizeUrl(socials.linkedin),
    },
    seo: {
      defaultMetaTitle: sanitizeText(seo.defaultMetaTitle, 200),
      defaultMetaDescription: sanitizeText(seo.defaultMetaDescription, 400),
      ogImageUrl: sanitizeUrl(seo.ogImageUrl),
    },
  };
}

export async function GET(_req: NextRequest) {
  try {
    const payload = await readCmsPayload<Partial<WebsiteSettings>>(
      "website-settings"
    );
    const settings = mergeWebsiteSettings(payload);
    return NextResponse.json({ ok: true, payload: settings }, { status: 200 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load settings." },
      { status: 500 }
    );
  }
}

async function saveSettings(req: NextRequest) {
  try {
    const authorized = await Promise.resolve(isAdminRequestAuthorized(req));
    if (!authorized) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const rawPayload = body?.payload ?? body;
    const sanitized = sanitizeSettingsPayload(rawPayload);
    const merged = mergeWebsiteSettings(sanitized);

    await writeCmsPayload<WebsiteSettings>("website-settings", merged);

    revalidatePath("/", "layout");
    revalidatePath("/contact");
    revalidatePath("/start-project");
    revalidatePath("/admin/dashboard/settings");

    return NextResponse.json({ ok: true, payload: merged }, { status: 200 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to save settings." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  return saveSettings(req);
}

export async function POST(req: NextRequest) {
  return saveSettings(req);
}