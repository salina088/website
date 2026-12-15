import { Schema, models, model } from "mongoose";

const ContactMessageSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: "" },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["unread", "replied", "archived"],
      default: "unread",
    },
  },
  { timestamps: true }
);

export const ContactMessage =
  models.ContactMessage || model("ContactMessage", ContactMessageSchema);