import { NextRequest, NextResponse } from "next/server";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import { connectDB } from "../../../../../lib/mongodb";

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
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    portfolioUrl: { type: String, trim: true, default: "" },
    coverNote: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["new", "reviewing", "shortlisted", "hired", "rejected"],
      default: "new",
    },
    adminNotes: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

const CareerApplication: Model<ICareerApplication> =
  mongoose.models.CareerApplication ||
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

function serializeApplication(doc: Record<string, any>) {
  return {
    ...doc,
    _id: String(doc._id),
    status: (doc.status as ApplicationStatus) || "new",
    adminNotes: typeof doc.adminNotes === "string" ? doc.adminNotes : "",
    createdAt: doc.createdAt
      ? new Date(String(doc.createdAt)).toISOString()
      : undefined,
    updatedAt: doc.updatedAt
      ? new Date(String(doc.updatedAt)).toISOString()
      : undefined,
  };
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid application ID." },
        { status: 400 }
      );
    }

    const doc = await CareerApplication.findById(id)
      .lean<ICareerApplication>()
      .exec();
    if (!doc) {
      return NextResponse.json(
        { success: false, message: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, application: serializeApplication(doc) },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/careers/apply/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load application." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid application ID." },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid request payload." },
        { status: 400 }
      );
    }

    const update: Record<string, unknown> = {};

    if ("status" in body) {
      const nextStatus = String(body.status ?? "").trim().toLowerCase();
      if (!VALID_STATUSES.has(nextStatus as ApplicationStatus)) {
        return NextResponse.json(
          { success: false, message: "Invalid status value." },
          { status: 400 }
        );
      }
      update.status = nextStatus;
    }

    if ("adminNotes" in body) {
      update.adminNotes = String(body.adminNotes ?? "").trim().slice(0, 2000);
    }

    if (Object.keys(update).length === 0) {
      return NextResponse.json(
        { success: false, message: "No valid fields to update." },
        { status: 400 }
      );
    }

    const updated = await CareerApplication.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    })
      .lean<ICareerApplication>()
      .exec();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, application: serializeApplication(updated) },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/careers/apply/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update application." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid application ID." },
        { status: 400 }
      );
    }

    const deleted = await CareerApplication.findByIdAndDelete(id)
      .lean<ICareerApplication>()
      .exec();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, deletedId: id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/careers/apply/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete application." },
      { status: 500 }
    );
  }
}