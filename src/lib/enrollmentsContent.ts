import "server-only";
import mongoose, { Schema, Model } from "mongoose";
import { connectDB } from "./mongodb";
import {
  DEFAULT_ENROLLMENTS_CONTENT,
  type EnrollmentsHeroContent,
  type EnrollmentsPageContent,
  type LearningStudioContent,
  type LearningStudioItem,
  type ProgramsSectionContent,
  type TeamTestimonialItem,
  type TestimonialsSectionContent,
  type TrainingProgramItem,
} from "./enrollmentsContent.shared";

export { DEFAULT_ENROLLMENTS_CONTENT };
export type {
  EnrollmentsHeroContent,
  EnrollmentsPageContent,
  LearningStudioContent,
  LearningStudioItem,
  ProgramsSectionContent,
  TeamTestimonialItem,
  TestimonialsSectionContent,
  TrainingProgramItem,
};

function cloneDefaultContent(): EnrollmentsPageContent {
  return JSON.parse(
    JSON.stringify(DEFAULT_ENROLLMENTS_CONTENT)
  ) as EnrollmentsPageContent;
}

const EnrollmentsPageSchema = new Schema<EnrollmentsPageContent>(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    hero: {
      type: Schema.Types.Mixed,
      default: () => cloneDefaultContent().hero,
    },
    learningStudio: {
      type: Schema.Types.Mixed,
      default: () => cloneDefaultContent().learningStudio,
    },
    programsSection: {
      type: Schema.Types.Mixed,
      default: () => cloneDefaultContent().programsSection,
    },
    testimonialsSection: {
      type: Schema.Types.Mixed,
      default: () => cloneDefaultContent().testimonialsSection,
    },
  },
  { timestamps: true }
);

export const EnrollmentsPageModel: Model<EnrollmentsPageContent> =
  (mongoose.models.EnrollmentsPage as Model<EnrollmentsPageContent>) ||
  mongoose.model<EnrollmentsPageContent>(
    "EnrollmentsPage",
    EnrollmentsPageSchema
  );

export async function getEnrollmentsPageContent(): Promise<EnrollmentsPageContent> {
  await connectDB();
  const doc = await EnrollmentsPageModel.findOne({ key: "default" })
    .lean<Partial<EnrollmentsPageContent> | null>();

  const defaults = cloneDefaultContent();
  if (!doc) return defaults;

  return {
    key: "default",
    hero: { ...defaults.hero, ...(doc.hero || {}) },
    learningStudio: {
      ...defaults.learningStudio,
      ...(doc.learningStudio || {}),
      items:
        Array.isArray(doc.learningStudio?.items) &&
        doc.learningStudio.items.length > 0
          ? doc.learningStudio.items
          : defaults.learningStudio.items,
    },
    programsSection: {
      ...defaults.programsSection,
      ...(doc.programsSection || {}),
      programs:
        Array.isArray(doc.programsSection?.programs) &&
        doc.programsSection.programs.length > 0
          ? doc.programsSection.programs
          : defaults.programsSection.programs,
    },
    testimonialsSection: {
      ...defaults.testimonialsSection,
      ...(doc.testimonialsSection || {}),
      items:
        Array.isArray(doc.testimonialsSection?.items) &&
        doc.testimonialsSection.items.length > 0
          ? doc.testimonialsSection.items
          : defaults.testimonialsSection.items,
    },
  };
}