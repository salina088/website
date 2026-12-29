import mongoose, { Schema, models, model, type Model } from "mongoose";

export type ApplicationStatus =
  | "new"
  | "reviewing"
  | "shortlisted"
  | "hired"
  | "rejected";

export interface ICareerApplication {
  roleId: string;
  roleCode: string;
  roleTitle: string;
  department: string;
  appliedDate: string;
  fullName: string;
  email: string;
  phone: string;
  portfolioUrl?: string;
  coverNote?: string;
  status: ApplicationStatus;
  adminNotes?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const CareerApplicationSchema = new Schema<ICareerApplication>(
  {
    roleId: { type: String, required: true, trim: true },
    roleCode: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    appliedDate: { type: String, required: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    portfolioUrl: { type: String, trim: true, default: "" },
    coverNote: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["new", "reviewing", "shortlisted", "hired", "rejected"],
      default: "new",
    },
    adminNotes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

const CareerApplication: Model<ICareerApplication> =
  (models.CareerApplication as Model<ICareerApplication>) ||
  model<ICareerApplication>("CareerApplication", CareerApplicationSchema);

export default CareerApplication;