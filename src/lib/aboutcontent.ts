
import mongoose, { Schema, models, model } from "mongoose";
import { aboutData } from "../data/about";

export type AboutContentData = typeof aboutData;

interface AboutPageDocument {
  key: string;
  hero: Record<string, unknown>;
  features: unknown[];
  overview: Record<string, unknown>;
  goals: unknown[];
  values: unknown[];
  milestones: Record<string, unknown>;
  culture: Record<string, unknown>;
  cta: Record<string, unknown>;
  createdAt?: Date;
  updatedAt?: Date;
}

async function connectDb() {
  if (mongoose.connection.readyState >= 1) return;

  const uri = process.env.MONGODB_URI;

  if (!uri) throw new Error("MONGODB_URI is not configured");

  await mongoose.connect(uri);
}

const AboutPageSchema = new Schema<AboutPageDocument>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "default",
    },
    hero: { type: Schema.Types.Mixed, default: {} },
    features: { type: Schema.Types.Mixed, default: [] },
    overview: { type: Schema.Types.Mixed, default: {} },
    goals: { type: Schema.Types.Mixed, default: [] },
    values: { type: Schema.Types.Mixed, default: [] },
    milestones: { type: Schema.Types.Mixed, default: {} },
    culture: { type: Schema.Types.Mixed, default: {} },
    cta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const AboutPageModel =
  (models.AboutPageContent as mongoose.Model<AboutPageDocument>) ||
  model<AboutPageDocument>("AboutPageContent", AboutPageSchema);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeValue<T>(fallback: T, override: unknown): T {
  if (override === undefined || override === null) {
    return fallback;
  }

  if (Array.isArray(fallback)) {
    return (Array.isArray(override) ? override : fallback) as T;
  }

  if (isPlainObject(fallback) && isPlainObject(override)) {
    const result: Record<string, unknown> = { ...fallback };

    for (const key of Object.keys(override)) {
      result[key] =
        key in fallback
          ? mergeValue(
              (fallback as Record<string, unknown>)[key],
              override[key]
            )
          : override[key];
    }

    return result as T;
  }

  return override as T;
}

export async function getAboutContent(): Promise<AboutContentData> {
  try {
    await connectDb();

    const doc = await AboutPageModel.findOne({ key: "default" }).lean();

    if (!doc) return aboutData;

    return mergeValue(aboutData, doc);
  } catch {
    return aboutData;
  }
}
