import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const COLLECTION = "abouts";
const FILTER = { key: "about-page" };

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

export async function GET() {
  try {
    await connectMongo();
    const db = mongoose.connection.db;
    if (!db) throw new Error("Database handle unavailable.");

    const about = await db.collection(COLLECTION).findOne(FILTER);
    return NextResponse.json(
      { success: true, about: about ?? null },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to fetch About content.",
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const raw = (await req.json()) as Record<string, unknown>;
    await connectMongo();
    const db = mongoose.connection.db;
    if (!db) throw new Error("Database handle unavailable.");

    const { _id: _ignored, ...cleanBody } = raw as Record<string, unknown> & {
      _id?: unknown;
    };
    void _ignored;

    const result = await db.collection(COLLECTION).findOneAndUpdate(
      FILTER,
      {
        $set: {
          ...cleanBody,
          key: "about-page",
          updatedAt: new Date(),
        },
      },
      { upsert: true, returnDocument: "after" }
    );

    const savedDoc =
      (result as { value?: unknown } | null)?.value ?? result ?? null;

    revalidatePath("/about", "page");
    revalidatePath("/admin/dashboard/about", "page");

    return NextResponse.json(
      {
        success: true,
        about: savedDoc,
        message: "About Us changes published to MongoDB.",
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Failed to save About content.",
      },
      { status: 500 }
    );
  }
}