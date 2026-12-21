import mongoose from "mongoose";
import { aboutData } from "../data/about";

export type AboutContentData = typeof aboutData;

async function connectDb() {
  if (mongoose.connection.readyState >= 1) return;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  await mongoose.connect(uri);
}

const AboutPageSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    hero: { type: mongoose.Schema.Types.Mixed, default: {} },
    features: { type: mongoose.Schema.Types.Mixed, default: [] },
    overview: { type: mongoose.Schema.Types.Mixed, default: {} },
    goals: { type: mongoose.Schema.Types.Mixed, default: [] },
    values: { type: mongoose.Schema.Types.Mixed, default: [] },
    milestones: { type: mongoose.Schema.Types.Mixed, default: {} },
    culture: { type: mongoose.Schema.Types.Mixed, default: {} },
    cta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const AboutPageModel =
  mongoose.models.AboutPageContent ||
  mongoose.model("AboutPageContent", AboutPageSchema);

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
          ? mergeValue(fallback[key], override[key])
          : override[key];
    }
    return result as T;
  }

  return override as T;
}

export async function getAboutContent(): Promise<AboutContentData> {
  try {
    await connectDb();
    const doc = (await AboutPageModel.findOne({ key: "default" }).lean()) as
      | Record<string, unknown>
      | null;

    if (!doc) return aboutData;

    return mergeValue(aboutData, doc);
  } catch {
    return aboutData;
  }
}