
import mongoose, { Schema, models, model } from "mongoose";

export interface EnrollmentDocument {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  course: string;
  programId?: string;
  message?: string;
  status: "new" | "contacted" | "enrolled" | "rejected";
  adminNotes: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const EnrollmentSchema = new Schema<EnrollmentDocument>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    programId: { type: String },
    message: { type: String },
    status: {
      type: String,
      enum: ["new", "contacted", "enrolled", "rejected"],
      default: "new",
    },
    adminNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

const Enrollment =
  (models.Enrollment as mongoose.Model<EnrollmentDocument>) ||
  model<EnrollmentDocument>("Enrollment", EnrollmentSchema);

export default Enrollment;
