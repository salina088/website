import mongoose, { Schema, models, model } from "mongoose";

const ProjectInquirySchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
    },
    service: {
      type: String,
      enum: [
        "Web Development",
        "Mobile App Development",
        "UI/UX Design",
        "Digital Marketing",
        "Others",
      ],
      default: "Web Development",
    },
    budget: {
      type: String,
      trim: true,
      default: "NPR 5,000 - 10,000",
    },
    details: {
      type: String,
      required: [true, "Project details are required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["new", "contacted", "closed"],
      default: "new",
    },
  },
  { timestamps: true }
);

export const ProjectInquiry =
  models.ProjectInquiry || model("ProjectInquiry", ProjectInquirySchema);