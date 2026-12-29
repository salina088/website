import { NextResponse } from "next/server";
import mongoose from "mongoose";
import CareerApplication from "@/models/CareerApplication";

export const dynamic = "force-dynamic";

type ApplicationStatus =
  | "new"
  | "reviewing"
  | "shortlisted"
  | "hired"
  | "rejected";

const VALID_STATUSES = new Set<ApplicationStatus>([
  "new",
  "reviewing",
  "shortlisted",
  "hired",
  "rejected",
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface MongooseGlobal {
  __careersMongooseConn?: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & MongooseGlobal;

async function connectCareersDb(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined.");
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!globalForMongoose.__careersMongooseConn) {
    globalForMongoose.__careersMongooseConn = mongoose
      .connect(uri)
      .catch((err: unknown) => {
        globalForMongoose.__careersMongooseConn = null;
        throw err;
      });
  }

  return globalForMongoose.__careersMongooseConn;
}

function toOptionalTrimmedString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export async function GET(req: Request) {
  try {
    await connectCareersDb();

    const { searchParams } = new URL(req.url);
    const rawStatus = searchParams.get("status")?.trim().toLowerCase();

    const query = CareerApplication.find();
    if (rawStatus && VALID_STATUSES.has(rawStatus as ApplicationStatus)) {
      query.where("status").equals(rawStatus);
    }

    const applications = await query.sort({ createdAt: -1 }).lean();

    return NextResponse.json({ success: true, applications }, { status: 200 });
  } catch (err) {
    console.error("GET /api/careers/apply error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to load applications." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const raw = body as Record<string, unknown>;
    const fullName = String(raw.fullName ?? "").trim();
    const email = String(raw.email ?? "").trim().toLowerCase();
    const phone = String(raw.phone ?? "").trim();
    const roleTitle = String(raw.roleTitle ?? "").trim();

    if (!fullName || !email || !roleTitle) {
      return NextResponse.json(
        {
          success: false,
          message: "Full name, email, and role title are required.",
        },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    await connectCareersDb();

    const application = await CareerApplication.create({
      roleId: toOptionalTrimmedString(raw.roleId),
      roleCode: toOptionalTrimmedString(raw.roleCode) ?? "ROLE",
      roleTitle,
      department: toOptionalTrimmedString(raw.department),
      appliedDate: toOptionalTrimmedString(raw.appliedDate),
      fullName,
      email,
      phone,
      portfolioUrl: toOptionalTrimmedString(raw.portfolioUrl),
      coverNote: toOptionalTrimmedString(raw.coverNote),
      status: "new" satisfies ApplicationStatus,
    });

    return NextResponse.json({ success: true, application }, { status: 201 });
  } catch (err) {
    if (err instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        { success: false, message: err.message },
        { status: 400 }
      );
    }
    if (err instanceof mongoose.Error.CastError) {
      return NextResponse.json(
        { success: false, message: "Invalid field format." },
        { status: 400 }
      );
    }
    console.error("POST /api/careers/apply error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to submit application." },
      { status: 500 }
    );
  }
}