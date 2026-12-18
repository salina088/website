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
  (models.Enrollment as mongoose.Model<any>) || model("Enrollment", EnrollmentSchema);

export default Enrollment;