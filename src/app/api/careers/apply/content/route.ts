import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import { connectDB } from "../../../../../lib/mongodb";

export const dynamic = "force-dynamic";

interface ICareersContent extends Document {
  key: string;
  hero: Record<string, unknown>;
  culture: Record<string, unknown>;
  roles: Record<string, unknown>;
  hiring: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const CareersContentSchema = new Schema<ICareersContent>(
  {
    key: { type: String, required: true, unique: true, default: "careers-page" },
    hero: { type: Schema.Types.Mixed, default: {} },
    culture: { type: Schema.Types.Mixed, default: {} },
    roles: { type: Schema.Types.Mixed, default: {} },
    hiring: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const CareersContent: Model<ICareersContent> =
  mongoose.models.CareersContent ||
  mongoose.model<ICareersContent>("CareersContent", CareersContentSchema);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function serializeContent(doc: Record<string, unknown>) {
  return {
    key: typeof doc.key === "string" ? doc.key : "careers-page",
    hero: isPlainObject(doc.hero) ? doc.hero : {},
    culture: isPlainObject(doc.culture) ? doc.culture : {},
    roles: isPlainObject(doc.roles) ? doc.roles : {},
    hiring: isPlainObject(doc.hiring) ? doc.hiring : {},
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : undefined,
  };
}

export async function GET() {
  try {
    await connectDB();

    const doc = await CareersContent.findOne({ key: "careers-page" })
      .lean<Record<string, unknown>>()
      .exec();

    return NextResponse.json(
      {
        success: true,
        content: doc ? serializeContent(doc) : null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/careers/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load Careers CMS content." },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    // TODO: Plug in your existing admin session/cookie verification before saving:
    // const isAdmin = await verifyAdminRequest(req);
    // if (!isAdmin) {
    //   return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    // }

    const body = await req.json().catch(() => null);
    if (!isPlainObject(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid CMS payload." },
        { status: 400 }
      );
    }

    const source = isPlainObject(body.content) ? body.content : body;

    if (
      !isPlainObject(source.hero) ||
      !isPlainObject(source.culture) ||
      !isPlainObject(source.roles) ||
      !isPlainObject(source.hiring)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Payload must include hero, culture, roles, and hiring objects.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const updated = await CareersContent.findOneAndUpdate(
      { key: "careers-page" },
      {
        $set: {
          key: "careers-page",
          hero: source.hero,
          culture: source.culture,
          roles: source.roles,
          hiring: source.hiring,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    )
      .lean<Record<string, unknown>>()
      .exec();

    return NextResponse.json(
      {
        success: true,
        message: "Careers CMS content published.",
        content: updated ? serializeContent(updated) : null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PUT /api/careers/content error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to publish Careers CMS content." },
      { status: 500 }
    );
  }
}