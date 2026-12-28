import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { readCmsPayload, writeCmsPayload } from "@/lib/cms-db";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import {
  mergeHomeContent,
  type HomeHeroContent,
  type HomePageContent,
} from "@/lib/home-cms";
import {
  mergeWebsiteSettings,
  type WebsiteSettings,
} from "@/lib/settings-cms";

function revalidateForCmsKey(key: string) {
  if (key === "home-page" || key === "home-hero") {
    revalidatePath("/");
    revalidatePath("/admin/dashboard/home");
    return;
  }
  if (key === "about-page") {
    revalidatePath("/about");
    revalidatePath("/admin/dashboard/about");
    return;
  }
  if (key === "services-page") {
    revalidatePath("/services");
    revalidatePath("/services/[slug]", "page");
    revalidatePath("/admin/dashboard/services");
    return;
  }
  if (key === "website-settings") {
    revalidatePath("/", "layout");
    revalidatePath("/admin/dashboard/settings");
  }
}

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key")?.trim() || "home-page";
  const payload = await readCmsPayload<Record<string, unknown>>(key);
  return NextResponse.json(
    { ok: true, key, payload },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  if (!(await isAdminRequestAuthorized(req))) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = (await req.json()) as {
      key?: string;
      payload?: unknown;
    };

    const key = body.key?.trim();
    if (!key || body.payload === undefined) {
      return NextResponse.json(
        { ok: false, message: "Missing key or payload." },
        { status: 400 }
      );
    }

    let savedPayload: unknown = body.payload;

    if (key === "home-page") {
      const normalized = mergeHomeContent(
        body.payload as Partial<HomePageContent>
      );
      await writeCmsPayload("home-page", normalized);
      await writeCmsPayload("home-hero", normalized.hero);
      savedPayload = normalized;
    } else if (key === "home-hero") {
      const current = await readCmsPayload<Partial<HomePageContent>>("home-page");
      const heroPatch = body.payload as Partial<HomeHeroContent>;
      const merged = mergeHomeContent({
        ...(current ?? {}),
        hero: {
          ...(current?.hero ?? {}),
          ...heroPatch,
        } as HomeHeroContent,
      });
      await writeCmsPayload("home-hero", merged.hero);
      await writeCmsPayload("home-page", merged);
      savedPayload = merged.hero;
    } else if (key === "website-settings") {
      const normalized = mergeWebsiteSettings(
        body.payload as Partial<WebsiteSettings>
      );
      await writeCmsPayload("website-settings", normalized);
      savedPayload = normalized;
    } else {
      await writeCmsPayload(key, body.payload);
    }

    revalidateForCmsKey(key);

    return NextResponse.json({ ok: true, key, payload: savedPayload });
  } catch (error) {
    console.error("CMS save failed:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to save CMS content." },
      { status: 500 }
    );
  }
}