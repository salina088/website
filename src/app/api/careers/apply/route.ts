import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import { connectDB } from "../../../../lib/mongodb";

export const dynamic = "force-dynamic";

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
  mongoose.models.CareerApplication ||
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

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request payload." },
        { status: 400 }
      );
    }

    const roleId = String(body.roleId ?? "").trim();
    const roleCode = String(body.roleCode ?? "").trim();
    const roleTitle = String(body.roleTitle ?? "").trim();
    const department = String(body.department ?? "").trim();
    const appliedDate = String(body.appliedDate ?? "").trim();
    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const portfolioUrl = String(body.portfolioUrl ?? "").trim();
    const coverNote = String(body.coverNote ?? "").trim();

    if (!roleId || !roleCode || !roleTitle || !department) {
      return NextResponse.json(
        { success: false, message: "Role details are missing." },
        { status: 400 }
      );
    }

    if (!appliedDate) {
      return NextResponse.json(
        { success: false, message: "Application date is missing." },
        { status: 400 }
      );
    }

    if (fullName.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your full name (at least 2 characters).",
        },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!hasMinPhoneDigits(phone, 10)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid phone number (at least 10 digits).",
        },
        { status: 400 }
      );
    }

    if (!isValidHttpUrl(portfolioUrl)) {
      return NextResponse.json(
        {
          success: false,
          message: "Portfolio/GitHub URL must start with http:// or https://.",
        },
        { status: 400 }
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
        message: "Application submitted successfully.",
        applicationId: created._id.toString(),
      },
      { status: 201 }
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { success: false, message: `Failed to save application: ${reason}` },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const internOnly = searchParams.get("internOnly") === "true";
    const statusParam = (searchParams.get("status") || "all").trim().toLowerCase();
    const roleCode = (searchParams.get("roleCode") || "all").trim().toUpperCase();
    const q = (searchParams.get("q") || "").trim();
    const format = (searchParams.get("format") || "json").trim().toLowerCase();

    const filter: Record<string, unknown> = {};

    if (internOnly) {
      filter.$or = [
        { roleCode: "SB-04" },
        { department: { $regex: "intern", $options: "i" } },
        { roleTitle: { $regex: "intern", $options: "i" } },
      ];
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
      const searchClauses = [
        { fullName: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
        { phone: { $regex: escaped, $options: "i" } },
        { roleCode: { $regex: escaped, $options: "i" } },
        { roleTitle: { $regex: escaped, $options: "i" } },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchClauses }];
        delete filter.$or;
      } else {
        filter.$or = searchClauses;
      }
    }

    const rows = await CareerApplication.find(filter).sort({ createdAt: -1 }).lean();
    const applications = rows.map((r) => ({
      ...r,
      _id: String(r._id),
      status: (r.status as ApplicationStatus) || "new",
      adminNotes: r.adminNotes || "",
      createdAt: r.createdAt ? new Date(String(r.createdAt)).toISOString() : undefined,
      updatedAt: r.updatedAt ? new Date(String(r.updatedAt)).toISOString() : undefined,
    }));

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

    return NextResponse.json({ success: true, applications }, { status: 200 });
  } catch (error) {
    console.error("GET /api/careers/apply error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to load career applications",
        applications: [],
      },
      { status: 500 }
    );
  }
}