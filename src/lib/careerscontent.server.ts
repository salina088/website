import mongoose, { Schema, type Document, type Model } from "mongoose";
import { connectDB } from "./mongodb";
import {
  DEFAULT_CAREERS_CONTENT,
  type CareersCultureItem,
  type CareersHeroContent,
  type CareersPageContentPayload,
  type CareersProcessStep,
  type CareersRoleItem,
} from "./careerscontent";

export const CAREERS_PAGE_KEY = "CAREERS-PAGE";
export const CAREERS_LOOKUP_KEYS = [CAREERS_PAGE_KEY, "careers-page"];

interface ICareersContentDoc extends Document {
  key: string;
  hero: CareersHeroContent;
  culture: CareersCultureItem[];
  roles: CareersRoleItem[];
  hiring: CareersProcessStep[];
  updatedAt: Date;
}

const CareersContentSchema = new Schema<ICareersContentDoc>(
  {
    key: { type: String, required: true, unique: true, index: true },
    hero: { type: Schema.Types.Mixed, default: DEFAULT_CAREERS_CONTENT.hero },
    culture: { type: Schema.Types.Mixed, default: DEFAULT_CAREERS_CONTENT.culture },
    roles: { type: Schema.Types.Mixed, default: DEFAULT_CAREERS_CONTENT.roles },
    hiring: { type: Schema.Types.Mixed, default: DEFAULT_CAREERS_CONTENT.hiring },
  },
  { timestamps: true }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.CareersContent) {
  delete mongoose.models.CareersContent;
}

export const CareersContentModel: Model<ICareersContentDoc> =
  mongoose.models.CareersContent ||
  mongoose.model<ICareersContentDoc>("CareersContent", CareersContentSchema);

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function nonEmptyStringOr(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

export function normalizeCareersPayload(raw: unknown): CareersPageContentPayload {
  const src = isPlainObject(raw) && isPlainObject(raw.content) ? raw.content : raw;
  const obj = isPlainObject(src) ? src : {};
  const heroObj = isPlainObject(obj.hero) ? obj.hero : {};

  const cultureItems = Array.isArray(obj.culture)
    ? obj.culture.filter(isPlainObject).map((item, index) => ({
        id: nonEmptyStringOr(item.id, `culture-${index + 1}`),
        title: stringOr(item.title, ""),
        description: stringOr(item.description, ""),
      }))
    : [];

  const roleItems = Array.isArray(obj.roles)
    ? obj.roles.filter(isPlainObject).map((item, index) => ({
        id: nonEmptyStringOr(item.id, `role-${index + 1}`),
        code: stringOr(item.code, ""),
        title: stringOr(item.title, ""),
        department: stringOr(item.department, ""),
        location: stringOr(item.location, ""),
        type: stringOr(item.type, ""),
        summary: stringOr(item.summary, ""),
      }))
    : [];

  const hiringItems = Array.isArray(obj.hiring)
    ? obj.hiring.filter(isPlainObject).map((item, index) => ({
        id: nonEmptyStringOr(item.id, `step-${index + 1}`),
        step: stringOr(item.step, ""),
        title: stringOr(item.title, ""),
        description: stringOr(item.description, ""),
      }))
    : [];

  return {
    hero: {
      badge: nonEmptyStringOr(heroObj.badge, DEFAULT_CAREERS_CONTENT.hero.badge),
      headline: nonEmptyStringOr(
        heroObj.headline,
        DEFAULT_CAREERS_CONTENT.hero.headline
      ),
      highlightText: nonEmptyStringOr(
        heroObj.highlightText,
        DEFAULT_CAREERS_CONTENT.hero.highlightText
      ),
      locationTag: nonEmptyStringOr(
        heroObj.locationTag,
        DEFAULT_CAREERS_CONTENT.hero.locationTag
      ),
      ctaLabel: nonEmptyStringOr(
        heroObj.ctaLabel,
        DEFAULT_CAREERS_CONTENT.hero.ctaLabel
      ),
      snapshotSummary: nonEmptyStringOr(
        heroObj.snapshotSummary,
        DEFAULT_CAREERS_CONTENT.hero.snapshotSummary
      ),
      description: nonEmptyStringOr(
        heroObj.description,
        DEFAULT_CAREERS_CONTENT.hero.description
      ),
    },
    culture: cultureItems.length > 0 ? cultureItems : DEFAULT_CAREERS_CONTENT.culture,
    roles: roleItems.length > 0 ? roleItems : DEFAULT_CAREERS_CONTENT.roles,
    hiring: hiringItems.length > 0 ? hiringItems : DEFAULT_CAREERS_CONTENT.hiring,
  };
}

export async function getCareersPageContent(): Promise<CareersPageContentPayload> {
  await connectDB();

  const doc = await CareersContentModel.findOne({
    key: { $in: CAREERS_LOOKUP_KEYS },
  })
    .sort({ updatedAt: -1 })
    .lean<Record<string, unknown>>()
    .exec();

  return normalizeCareersPayload(doc ?? DEFAULT_CAREERS_CONTENT);
}