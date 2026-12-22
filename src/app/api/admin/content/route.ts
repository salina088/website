import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCmsDb } from "../../../../lib/cms-db";
import { isAdminRequestAuthorized } from "../../../../lib/adminAuth";

export const runtime = "nodejs";

const ALLOWED_KEYS = new Set([
  "home-page",
  "home-hero",
  "home-partners",
  "home-expertise",
  "home-about",
  "home-testimonials",
  "services-page",
  "contact-page",
  "start-project-page",
  "footer",
  "settings",
]);

export async function GET(req: NextRequest) {
  if (!(await isAdminRequestAuthorized(req))) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized — please sign in again on /admin." },
      { status: 401 }
    );
  }

  const key = req.nextUrl.searchParams.get("key") || "home-page";
  if (!ALLOWED_KEYS.has(key)) {
    return NextResponse.json(
      { ok: false, message: "Invalid content key." },
      { status: 400 }
    );
  }

  try {
    const db = await getCmsDb();
    const collectionName = process.env.CMS_COLLECTION || "sitecontents";
    const doc = await db.collection(collectionName).findOne({ key });

    return NextResponse.json({
      ok: true,
      data: doc ?? { key, payload: null },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Database read failed.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminRequestAuthorized(req))) {
    return NextResponse.json(
      { ok: false, message: "Unauthorized — please sign in again on /admin." },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const key = typeof body?.key === "string" ? body.key : "";
  const payload = body?.payload;

  if (
    !key ||
    !ALLOWED_KEYS.has(key) ||
    !payload ||
    typeof payload !== "object" ||
    Array.isArray(payload)
  ) {
    return NextResponse.json(
      { ok: false, message: "Invalid key or payload." },
      { status: 400 }
    );
  }

  try {
    const db = await getCmsDb();
    const collectionName = process.env.CMS_COLLECTION || "sitecontents";
    const now = new Date().toISOString();

    const result = await db.collection(collectionName).updateOne(
      { key },
      {
        $set: { key, payload, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    if (key === "home-page") {
      const hero = (payload as { hero?: unknown }).hero;
      if (hero && typeof hero === "object" && !Array.isArray(hero)) {
        await db.collection(collectionName).updateOne(
          { key: "home-hero" },
          {
            $set: { key: "home-hero", payload: hero, updatedAt: now },
            $setOnInsert: { createdAt: now },
          },
          { upsert: true }
        );
      }
    }

    if (key === "services-page") {
      revalidatePath("/services");
      revalidatePath("/services/[slug]", "page");
    } else if (key === "contact-page") {
      revalidatePath("/contact");
    } else if (key === "start-project-page") {
      revalidatePath("/start-project");
    } else if (key === "footer" || key === "settings") {
      revalidatePath("/", "layout");
    } else {
      revalidatePath("/");
    }

    return NextResponse.json({
      ok: true,
      key,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      upsertedId: result.upsertedId ?? null,
      data: { key, payload, updatedAt: now },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save content.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}