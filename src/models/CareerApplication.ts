import mongoose, { Schema, models, model } from "mongoose";

const CareerApplicationSchema = new Schema(
  {
    roleId: { type: String, required: true, trim: true },
    roleCode: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    appliedDate: { type: String, required: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    portfolioUrl: { type: String, default: "" },
    coverNote: { type: String, default: "" },
    status: {
      type: String,
      enum: ["new", "reviewing", "shortlisted", "hired", "rejected"],
      default: "new",
    },
  },
  { timestamps: true }
);

const CareerApplication =
  (models.CareerApplication as mongoose.Model<any>) ||
  model("CareerApplication", CareerApplicationSchema);

export default CareerApplication;