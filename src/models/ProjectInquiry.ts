import mongoose, { Schema, models, model, type Model } from "mongoose";

export interface IProjectInquiry {
  fullName: string;
  email: string;
  service: string;
  budget: string;
  details: string;
  status: "new" | "contacted" | "closed";
  createdAt?: Date;
  updatedAt?: Date;
}

const ProjectInquirySchema = new Schema<IProjectInquiry>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    service: { type: String, required: true, trim: true },
    budget: { type: String, required: true, trim: true },
    details: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
  },
  { timestamps: true }
);

if (models.ProjectInquiry) {
  delete models.ProjectInquiry;
}

export const ProjectInquiry: Model<IProjectInquiry> = model<IProjectInquiry>(
  "ProjectInquiry",
  ProjectInquirySchema
);