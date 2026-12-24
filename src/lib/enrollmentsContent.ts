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

const EnrollmentsPageSchema = new Schema<EnrollmentsPageContent>(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    hero: {
      type: Schema.Types.Mixed,
      default: DEFAULT_ENROLLMENTS_CONTENT.hero,
    },
    learningStudio: {
      type: Schema.Types.Mixed,
      default: DEFAULT_ENROLLMENTS_CONTENT.learningStudio,
    },
    programsSection: {
      type: Schema.Types.Mixed,
      default: DEFAULT_ENROLLMENTS_CONTENT.programsSection,
    },
    testimonialsSection: {
      type: Schema.Types.Mixed,
      default: DEFAULT_ENROLLMENTS_CONTENT.testimonialsSection,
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

  if (!doc) return DEFAULT_ENROLLMENTS_CONTENT;

  return {
    key: "default",
    hero: { ...DEFAULT_ENROLLMENTS_CONTENT.hero, ...(doc.hero || {}) },
    learningStudio: {
      ...DEFAULT_ENROLLMENTS_CONTENT.learningStudio,
      ...(doc.learningStudio || {}),
      items:
        Array.isArray(doc.learningStudio?.items) &&
        doc.learningStudio.items.length > 0
          ? doc.learningStudio.items
          : DEFAULT_ENROLLMENTS_CONTENT.learningStudio.items,
    },
    programsSection: {
      ...DEFAULT_ENROLLMENTS_CONTENT.programsSection,
      ...(doc.programsSection || {}),
      programs:
        Array.isArray(doc.programsSection?.programs) &&
        doc.programsSection.programs.length > 0
          ? doc.programsSection.programs
          : DEFAULT_ENROLLMENTS_CONTENT.programsSection.programs,
    },
    testimonialsSection: {
      ...DEFAULT_ENROLLMENTS_CONTENT.testimonialsSection,
      ...(doc.testimonialsSection || {}),
      items:
        Array.isArray(doc.testimonialsSection?.items) &&
        doc.testimonialsSection.items.length > 0
          ? doc.testimonialsSection.items
          : DEFAULT_ENROLLMENTS_CONTENT.testimonialsSection.items,
    },
  };
}