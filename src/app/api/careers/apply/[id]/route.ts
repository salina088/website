import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import { connectDB } from "../../../../../lib/mongodb";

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

async function getRouteId(
  context: { params?: Promise<{ id?: string }> } | undefined
): Promise<string> {
  const params = context?.params ? await context.params : undefined;
  return typeof params?.id === "string"
    ? decodeURIComponent(params.id).trim()
    : "";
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

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const id = await getRouteId(context);
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid application ID." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    await connectDB();
    const doc = await CareerApplication.findById(id).lean();
    if (!doc) {
      return NextResponse.json(
        { success: false, message: "Application not found." },
        { status: 404, headers: NO_STORE_JSON }
      );
    }

    return NextResponse.json(
      {
        success: true,
        application: serializeApplication(
          doc as unknown as Record<string, unknown>
        ),
      },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { success: false, message: `Failed to load application: ${reason}` },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const id = await getRouteId(context);
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid application ID." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    const rawBody: unknown = await req.json().catch(() => null);
    if (!isRecord(rawBody)) {
      return NextResponse.json(
        { success: false, message: "Invalid request payload." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    const updates: Record<string, unknown> = {};
    for (const field of [
      "roleId",
      "roleCode",
      "roleTitle",
      "department",
      "appliedDate",
      "fullName",
      "phone",
      "portfolioUrl",
      "adminNotes",
    ] as const) {
      if (typeof rawBody[field] === "string") {
        updates[field] = rawBody[field].trim();
      }
    }

    if (typeof rawBody.coverNote === "string") {
      updates.coverNote = rawBody.coverNote.trim();
    } else if (typeof rawBody.whyGreatFit === "string") {
      updates.coverNote = rawBody.whyGreatFit.trim();
    }

    if (typeof rawBody.email === "string") {
      const email = rawBody.email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        return NextResponse.json(
          { success: false, message: "Please enter a valid email address." },
          { status: 400, headers: NO_STORE_JSON }
        );
      }
      updates.email = email;
    }

    if (typeof updates.phone === "string") {
      const digits = updates.phone.replace(/\D/g, "");
      if (digits.length < 10 || !PHONE_FORMAT_REGEX.test(updates.phone)) {
        return NextResponse.json(
          { success: false, message: "Please enter a valid phone number." },
          { status: 400, headers: NO_STORE_JSON }
        );
      }
    }

    if (
      typeof updates.portfolioUrl === "string" &&
      !isValidHttpUrl(updates.portfolioUrl)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Portfolio/GitHub URL must start with http:// or https://.",
        },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    if (typeof rawBody.status === "string") {
      const status = rawBody.status.trim().toLowerCase();
      if (!VALID_STATUSES.has(status as ApplicationStatus)) {
        return NextResponse.json(
          { success: false, message: "Invalid status value." },
          { status: 400, headers: NO_STORE_JSON }
        );
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields provided to update." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    await connectDB();
    const updated = await CareerApplication.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Application not found." },
        { status: 404, headers: NO_STORE_JSON }
      );
    }

    return NextResponse.json(
      {
        success: true,
        application: serializeApplication(
          updated as unknown as Record<string, unknown>
        ),
      },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { success: false, message: `Failed to update application: ${reason}` },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PATCH(req, context);
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const id = await getRouteId(context);
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid application ID." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    await connectDB();
    const deleted = await CareerApplication.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Application not found." },
        { status: 404, headers: NO_STORE_JSON }
      );
    }

    return NextResponse.json(
      { success: true, deletedId: id },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { success: false, message: `Failed to delete application: ${reason}` },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}