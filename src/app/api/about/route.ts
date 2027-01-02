import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const COLLECTION = "abouts";
const FILTER = { key: "about-page" };
const CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0, s-maxage=0",
  Pragma: "no-cache",
  Expires: "0",
};

declare global {
  // eslint-disable-next-line no-var
  var __mongooseAboutConn: Promise<typeof mongoose> | undefined;
}

async function connectMongo() {
  if (mongoose.connection.readyState === 1) return mongoose;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing in environment variables.");
  if (!global.__mongooseAboutConn) {
    global.__mongooseAboutConn = mongoose.connect(uri);
  }
  return global.__mongooseAboutConn;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeCtaForStorage(rawCta: unknown) {
  const cta = isRecord(rawCta) ? rawCta : {};
  const cards = Array.isArray(cta.cards)
    ? cta.cards
    : Array.isArray(cta.highlights)
    ? cta.highlights
    : [];

  return {
    ...cta,
    cards,
    highlights: cards,
  };
}

export async function GET() {
  try {
    await connectMongo();
    const db = mongoose.connection.db;
    if (!db) throw new Error("Database handle unavailable.");

    const about = await db.collection(COLLECTION).findOne(FILTER);
    return NextResponse.json(
      { success: true, about: about ?? null },
      { headers: CACHE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to fetch About content.",
      },
      { status: 500, headers: CACHE_HEADERS }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const parsed = (await req.json()) as unknown;
    if (!isRecord(parsed)) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400, headers: CACHE_HEADERS }
      );
    }

    await connectMongo();
    const db = mongoose.connection.db;
    if (!db) throw new Error("Database handle unavailable.");

    const cleanBody = { ...parsed };
    delete cleanBody._id;

    const normalizedBody: Record<string, unknown> = {
      ...cleanBody,
      cta: normalizeCtaForStorage(cleanBody.cta),
    };

    const result = await db.collection(COLLECTION).findOneAndUpdate(
      FILTER,
      {
        $set: {
          ...normalizedBody,
          key: "about-page",
          updatedAt: new Date(),
        },
      },
      { upsert: true, returnDocument: "after", includeResultMetadata: true }
    );

    const savedDoc =
      isRecord(result) && "value" in result ? result.value ?? null : result ?? null;

    revalidatePath("/", "layout");
    revalidatePath("/about", "page");
    revalidatePath("/admin/dashboard/about", "page");

    try {
      revalidateTag("about-page", { expire: 0 });
    } catch {
      // Safe no-op if no tagged fetch cache entry exists in this Next.js runtime
    }

    return NextResponse.json(
      {
        success: true,
        about: savedDoc,
        message: "About Us changes published to MongoDB.",
      },
      { headers: CACHE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to save About content.",
      },
      { status: 500, headers: CACHE_HEADERS }
    );
  }
}