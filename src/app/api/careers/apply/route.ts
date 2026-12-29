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

interface SerializedCareerApplication {
  _id: string;
  roleId: string;
  roleCode: string;
  roleTitle: string;
  department: string;
  appliedDate: string;
  fullName: string;
  email: string;
  phone: string;
  portfolioUrl: string;
  coverNote: string;
  status: ApplicationStatus;
  adminNotes: string;
  createdAt?: string;
  updatedAt?: string;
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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_FORMAT_REGEX = /^[+\d][\d\s()-]{8,24}$/;
const VALID_STATUSES = new Set<ApplicationStatus>([
  "new",
  "reviewing",
  "shortlisted",
  "hired",
  "rejected",
]);

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function hasMinPhoneDigits(phone: string, minDigits = 10): boolean {
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.length >= minDigits && PHONE_FORMAT_REGEX.test(phone);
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

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

function toIsoOrUndefined(value: unknown): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function serializeApplication(
  r: Record<string, unknown>
): SerializedCareerApplication {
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
    createdAt: toIsoOrUndefined(r.createdAt),
    updatedAt: toIsoOrUndefined(r.updatedAt),
  };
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

    const roleId = String(rawBody.roleId ?? "").trim();
    const roleCode = String(rawBody.roleCode ?? "").trim();
    const roleTitle = String(rawBody.roleTitle ?? "").trim();
    const department = String(rawBody.department ?? "").trim();
    const appliedDate = String(rawBody.appliedDate ?? "").trim();
    const fullName = String(rawBody.fullName ?? "").trim();
    const email = String(rawBody.email ?? "").trim().toLowerCase();
    const phone = String(rawBody.phone ?? "").trim();
    const portfolioUrl = String(rawBody.portfolioUrl ?? "").trim();
    const coverNote = String(rawBody.coverNote ?? "").trim();

    if (!roleId || !roleCode || !roleTitle || !department) {
      return NextResponse.json(
        { success: false, message: "Role details are missing." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    if (!appliedDate) {
      return NextResponse.json(
        { success: false, message: "Application date is missing." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    if (fullName.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your full name (at least 2 characters).",
        },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400, headers: NO_STORE_JSON }
      );
    }

    if (!hasMinPhoneDigits(phone, 10)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid phone number (at least 10 digits).",
        },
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

    const application = serializeApplication(
      created.toObject() as unknown as Record<string, unknown>
    );

    return NextResponse.json(
      {
        success: true,
        message: "Application submitted successfully.",
        applicationId: created._id.toString(),
        application,
      },
      { status: 201, headers: NO_STORE_JSON }
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { success: false, message: `Failed to save application: ${reason}` },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const internOnly = searchParams.get("internOnly") === "true";
    const statusParam = (searchParams.get("status") || "all")
      .trim()
      .toLowerCase();
    const roleCode = (searchParams.get("roleCode") || "all")
      .trim()
      .toUpperCase();
    const q = (searchParams.get("q") || "").trim();
    const format = (searchParams.get("format") || "json").trim().toLowerCase();

    const filter: Record<string, unknown> = {};
    const orConditions: Array<Record<string, unknown>> = [];

    if (internOnly) {
      orConditions.push(
        { roleCode: "SB-04" },
        { department: { $regex: "intern", $options: "i" } },
        { roleTitle: { $regex: "intern", $options: "i" } }
      );
    }

    if (
      statusParam !== "all" &&
      VALID_STATUSES.has(statusParam as ApplicationStatus)
    ) {
      filter.status = statusParam;
    }

    if (roleCode !== "ALL" && roleCode) {
      filter.roleCode = roleCode;
    }

    if (q) {
      const escaped = escapeRegex(q);
      const searchClauses: Array<Record<string, unknown>> = [
        { fullName: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
        { roleCode: { $regex: escaped, $options: "i" } },
        { roleTitle: { $regex: escaped, $options: "i" } },
      ];
      if (orConditions.length > 0) {
        filter.$and = [{ $or: orConditions }, { $or: searchClauses }];
      } else {
        filter.$or = searchClauses;
      }
    } else if (orConditions.length > 0) {
      filter.$or = orConditions;
    }

    const rows = await CareerApplication.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    const applications: SerializedCareerApplication[] = rows.map((r) =>
      serializeApplication(r as unknown as Record<string, unknown>)
    );

    if (format === "csv") {
      const headers = [
        "Role Code",
        "Role Title",
        "Department",
        "Applicant Name",
        "Email",
        "Phone",
        "Portfolio / GitHub",
        "Why Great Fit",
        "Status",
        "Admin Notes",
        "Applied Date",
      ];
      const lines = applications.map((r) =>
        [
          csvCell(r.roleCode),
          csvCell(r.roleTitle),
          csvCell(r.department || ""),
          csvCell(r.fullName),
          csvCell(r.email),
          csvCell(r.phone),
          csvCell(r.portfolioUrl || ""),
          csvCell(r.coverNote || ""),
          csvCell(r.status),
          csvCell(r.adminNotes || ""),
          csvCell(
            r.appliedDate ||
              (r.createdAt
                ? new Date(r.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Recent")
          ),
        ].join(",")
      );

      const csv = [headers.map(csvCell).join(","), ...lines].join("\n");
      const filename = internOnly
        ? "synthbit-intern-applications.csv"
        : "synthbit-career-applications.csv";

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    return NextResponse.json(
      { success: true, applications },
      { status: 200, headers: NO_STORE_JSON }
    );
  } catch (error) {
    console.error("GET /api/careers/apply error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to load career applications",
        applications: [],
      },
      { status: 500, headers: NO_STORE_JSON }
    );
  }
}