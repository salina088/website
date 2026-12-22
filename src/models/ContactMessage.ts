import mongoose, { Schema, models, model, type Model } from "mongoose";

export type ContactMessageStatus = "unread" | "replied" | "archived";

export interface IContactMessage {
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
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

export const ContactMessage: Model<IContactMessage> =
  (models.ContactMessage as Model<IContactMessage>) ||
  model<IContactMessage>("ContactMessage", ContactMessageSchema);