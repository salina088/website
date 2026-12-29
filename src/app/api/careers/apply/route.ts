import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import {
  DEFAULT_CAREERS_CONTENT,
  type CareersPageContentPayload,
} from "@/lib/careerscontent";

export const dynamic = "force-dynamic";

const CMS_KEY = "CAREERS-PAGE";

interface ICareersPageContent extends Document {
  key: string;
  content: CareersPageContentPayload;
  updatedAt: Date;
}

const CareersPageContentSchema = new Schema<ICareersPageContent>(
  {
    key: { type: String, required: true, unique: true, index: true },
    content: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const CareersPageContentModel: Model<ICareersPageContent> =
  mongoose.models.CareersPageContent ||
  mongoose.model<ICareersPageContent>(
    "CareersPageContent",
    CareersPageContentSchema
  );

interface MongooseGlobal {
  __careersMongooseConn?: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & MongooseGlobal;

async function connectCareersDb(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!globalForMongoose.__careersMongooseConn) {
    globalForMongoose.__careersMongooseConn = mongoose
      .connect(uri)
      .catch((err: unknown) => {
        globalForMongoose.__careersMongooseConn = null;
        throw err;
      });
  }

  return globalForMongoose.__careersMongooseConn;
}

export async function POST() {
  try {
    await connectCareersDb();

    const updated = await CareersPageContentModel.findOneAndUpdate(
      { key: CMS_KEY },
      { $set: { key: CMS_KEY, content: DEFAULT_CAREERS_CONTENT } },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    revalidatePath("/careers");

    return NextResponse.json(
      {
        success: true,
        key: CMS_KEY,
        content: updated?.content ?? DEFAULT_CAREERS_CONTENT,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("POST /api/careers/content/reset error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to reset Careers CMS content." },
      { status: 500 }
    );
  }
}