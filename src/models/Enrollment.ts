import mongoose, { Schema, models, model } from "mongoose";

const EnrollmentSchema = new Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    course: { type: String, required: true },
    message: { type: String },
  },
  { timestamps: true }
);

const Enrollment =
  models.Enrollment || model("Enrollment", EnrollmentSchema);

export default Enrollment;