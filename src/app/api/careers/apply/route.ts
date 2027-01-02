import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import { connectDB } from "../../../../lib/mongodb";

export const dynamic = "force-dynamic";

const NO_STORE_JSON = { "Cache-Control": "no-store" } as const;

type ApplicationStatus =
  | "new"
  | "reviewing"
  | "shortlisted"
  | "hired"
  | "rejected";

interface ICareerApplication extends Document {
  roleId: string;
  roleCode: string;
  roleTitle: string;
  department: string;
  appliedDate: string;
  fullName: string;
  email: string;
  phone: string;
  portfolioUrl?: string;
  coverNote?: string;
  status: ApplicationStatus;
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CareerApplicationSchema = new Schema<ICareerApplication>(
  {
    roleId: { type: String, required: true, trim: true },
    roleCode: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    appliedDate: { type: String, required: true, trim: true },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 25,
    },
    portfolioUrl: { type: String, trim: true, maxlength: 300, default: "" },
    coverNote: { type: String, trim: true, maxlength: 2000, default: "" },
    status: {
      type: String,
      enum: ["new", "reviewing", "shortlisted", "hired", "rejected"],
      default: "new",
    },
    adminNotes: { type: String, trim: true, maxlength: 2000, default: "" },
  },
  { timestamps: true }
);

const CareerApplication: Model<ICareerApplication> =
  (mongoose.models.CareerApplication as Model<ICareerApplication> | undefined) ||
  mongoose.model<ICareerApplication>(
    "CareerApplication",
    CareerApplicationSchema
  );

const VALID_STATUSES = new Set<ApplicationStatus>([
  "new",
  "reviewing",
  "shortlisted",
  "hired",
  "rejected",
]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_FORMAT_REGEX = /^[+\d][\d\s()-]{8,24}$/;

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function toIsoString(val: unknown): string | undefined {
  if (!val) return undefined;
  const date = val instanceof Date ? val : new Date(String(val));
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function serializeApplication(r: Record<string, unknown>) {
  const rawStatus = String(r.status ?? "new").toLowerCase();
  const status: ApplicationStatus = VALID_STATUSES.has(
    rawStatus as ApplicationStatus
  )
    ? (rawStatus as ApplicationStatus)
    : "new";

  return {
    _id: String(r._id ?? ""),
    roleId: String(r.roleId ?? ""),
    roleCode: String(r.roleCode ?? ""),
    roleTitle: String(r.roleTitle ?? ""),
    department: String(r.department ?? ""),
    appliedDate: String(r.appliedDate ?? ""),
    fullName: String(r.fullName ?? ""),
    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),
    portfolioUrl: typeof r.portfolioUrl === "string" ? r.portfolioUrl : "",
    coverNote: typeof r.coverNote === "string" ? r.coverNote : "",
    status,
    adminNotes: typeof r.adminNotes === "string" ? r.adminNotes : "",
    createdAt: toIsoString(r.createdAt),
    updatedAt: toIsoString(r.updatedAt),
  };
}

export async function GET() {
  try {
    await connectDB();
    const docs = await CareerApplication.find({})
      .sort({ createdAt: -1 })
      .lean();

    const applications = docs.map((doc) =>
      serializeApplication(doc as unknown as Record<string, unknown>)
    );

    return NextResponse.json(
      { success: true, applications },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { success: false, message: `Failed to load applications: ${reason}` },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const rawBody: unknown = await req.json().catch(() => null);
    if (!isRecord(rawBody)) {
      return NextResponse.json(
        { success: false, message: "Invalid request payload." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    const fullName =
      typeof rawBody.fullName === "string" ? rawBody.fullName.trim() : "";
    const email =
      typeof rawBody.email === "string"
        ? rawBody.email.trim().toLowerCase()
        : "";
    const phone =
      typeof rawBody.phone === "string" ? rawBody.phone.trim() : "";
    const roleTitle =
      typeof rawBody.roleTitle === "string" ? rawBody.roleTitle.trim() : "";
    const roleCode =
      typeof rawBody.roleCode === "string" && rawBody.roleCode.trim()
        ? rawBody.roleCode.trim()
        : "ROLE";
    const roleId =
      typeof rawBody.roleId === "string" && rawBody.roleId.trim()
        ? rawBody.roleId.trim()
        : roleCode;
    const department =
      typeof rawBody.department === "string" && rawBody.department.trim()
        ? rawBody.department.trim()
        : "General";
    const portfolioUrl =
      typeof rawBody.portfolioUrl === "string"
        ? rawBody.portfolioUrl.trim()
        : "";
    const coverNote =
      typeof rawBody.coverNote === "string"
        ? rawBody.coverNote.trim()
        : typeof rawBody.whyGreatFit === "string"
          ? rawBody.whyGreatFit.trim()
          : "";
    const appliedDate =
      typeof rawBody.appliedDate === "string" && rawBody.appliedDate.trim()
        ? rawBody.appliedDate.trim()
        : new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });

    if (fullName.length < 2) {
      return NextResponse.json(
        { success: false, message: "Please enter your full name." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || !PHONE_FORMAT_REGEX.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid phone number." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    if (!roleTitle) {
      return NextResponse.json(
        { success: false, message: "Role title is required." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    if (!isValidHttpUrl(portfolioUrl)) {
      return NextResponse.json(
        {
          success: false,
          message: "Portfolio/GitHub URL must start with http:// or https://.",
        },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    await connectDB();
    const created = await CareerApplication.create({
      roleId,
      roleCode,
      roleTitle,
      department,
      appliedDate,
      fullName,
      email,
      phone,
      portfolioUrl,
      coverNote,
      status: "new",
      adminNotes: "",
    });

    return NextResponse.json(
      {
        success: true,
        application: serializeApplication(
          created.toObject() as unknown as Record<string, unknown>
        ),
      },
      { status: 201, headers: NO_STORE_JSON }
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { success: false, message: `Failed to submit application: ${reason}` },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}
