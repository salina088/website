import mongoose, { Schema, Model } from "mongoose";

export interface ISecurityLogEntry {
  type: "login" | "password" | "twofactor";
  title: string;
  subtitle?: string;
  badge?: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface IAdmin {
  fullName: string;
  email: string;
  phoneNumber: string;
  role: "Administrator" | "Super Admin" | "Moderator";
  bio: string;
  avatarUrl: string;
  passwordHash: string;
  passwordUpdatedAt?: Date;
  twoFactorEnabled: boolean;
  loginAlertsEnabled: boolean;
  accountStatus: "Active" | "Suspended";
  lastLoginAt: Date;
  securityLogs: ISecurityLogEntry[];
  createdAt: Date;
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
    ipAddress: { type: String, default: "", trim: true },
    userAgent: { type: String, default: "", trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const AdminSchema = new Schema<IAdmin>(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phoneNumber: { type: String, default: "", trim: true },
    role: {
      type: String,
      enum: ["Administrator", "Super Admin", "Moderator"],
      default: "Administrator",
    },
    bio: { type: String, default: "", maxlength: 200 },
    avatarUrl: { type: String, default: "" },
    passwordHash: { type: String, required: true },
    passwordUpdatedAt: { type: Date },
    twoFactorEnabled: { type: Boolean, default: false },
    loginAlertsEnabled: { type: Boolean, default: true },
    accountStatus: {
      type: String,
      enum: ["Active", "Suspended"],
      default: "Active",
    },
    lastLoginAt: { type: Date, default: Date.now },
    securityLogs: { type: [SecurityLogSchema], default: [] },
  },
  { timestamps: true }
);

AdminSchema.index({ "securityLogs.createdAt": -1 });

export const Admin: Model<IAdmin> =
  (mongoose.models.Admin as Model<IAdmin>) ||
  mongoose.model<IAdmin>("Admin", AdminSchema);