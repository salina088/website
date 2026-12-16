import mongoose, { Schema, models, model } from "mongoose";

const EnrollmentSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    course: { type: String, required: true, trim: true },
    programId: { type: String },
    message: { type: String },
  },
  { timestamps: true }
);

const Enrollment = models.Enrollment || model("Enrollment", EnrollmentSchema);

export default Enrollment;