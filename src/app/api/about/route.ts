import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { AboutPageModel, getAboutContent } from "../../../lib/aboutcontent";

async function connectDb() {
  if (mongoose.connection.readyState >= 1) return;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  await mongoose.connect(uri);
}

function cleanSection(input: unknown, fallback: unknown) {
  if (input === undefined || input === null) return fallback;
  if (Array.isArray(input)) return input;
  if (typeof input === "object") {
    const copy = { ...(input as Record<string, unknown>) };
    delete copy._id;
    delete copy.__v;
    delete copy.key;
    delete copy.createdAt;
    delete copy.updatedAt;
    return copy;
  }
  return fallback;
}

export async function GET() {
  try {
    const about = await getAboutContent();
    return NextResponse.json({ success: true, about });
  } catch (err) {
    console.error("GET /api/about error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load About content." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    await connectDb();
    const body = (await req.json()) as Record<string, unknown>;

    const updated = await AboutPageModel.findOneAndUpdate(
      { key: "default" } as never,
      {
        $set: {
          key: "default",
          hero: cleanSection(body?.hero, {}),
          features: cleanSection(body?.features, []),
          overview: cleanSection(body?.overview, {}),
          goals: cleanSection(body?.goals, []),
          values: cleanSection(body?.values, []),
          milestones: cleanSection(body?.milestones, {}),
          culture: cleanSection(body?.culture, {}),
          cta: cleanSection(body?.cta, {}),
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return NextResponse.json({ success: true, about: updated });
  } catch (err) {
    console.error("PUT /api/about error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to save About content." },
      { status: 500 }
    );
  }
}