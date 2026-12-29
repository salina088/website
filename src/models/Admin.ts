import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISecurityLogEntry {
  type: "login" | "password" | "twofactor";
  title: string;
  subtitle: string;
  badge: string;
  createdAt: Date;
}

export interface IAdmin extends Document {
  fullName: string;
  email: string;
  phoneNumber: string;
  role: "Administrator" | "Super Admin" | "Moderator";
  bio: string;
  avatarUrl: string;
  passwordHash: string;
  twoFactorEnabled: boolean;
  loginAlertsEnabled: boolean;
  accountStatus: "Active" | "Suspended";
  lastLoginAt: Date;
  securityLogs: ISecurityLogEntry[];
  updatedAt: Date;
}

const SecurityLogSchema = new Schema<ISecurityLogEntry>(
  {
    type: {
      type: String,
      enum: ["login", "password", "twofactor"],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: "", trim: true },
    badge: { type: String, default: "Completed", trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const AdminSchema = new Schema<IAdmin>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phoneNumber: { type: String, default: "", trim: true },
    role: {
      type: String,
      enum: ["Administrator", "Super Admin", "Moderator"],
      default: "Administrator",
    },
    bio: { type: String, default: "", maxlength: 200 },
    avatarUrl: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    twoFactorEnabled: { type: Boolean, default: false },
    loginAlertsEnabled: { type: Boolean, default: true },
    accountStatus: { type: String, enum: ["Active", "Suspended"], default: "Active" },
    lastLoginAt: { type: Date, default: Date.now },
    securityLogs: { type: [SecurityLogSchema], default: [] },
  },
  { timestamps: true }
);

export const Admin: Model<IAdmin> =
  mongoose.models.Admin || mongoose.model<IAdmin>("Admin", AdminSchema);