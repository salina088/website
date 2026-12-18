import { NextResponse } from "next/server";
import mongoose, { Schema, type Document, type Model } from "mongoose";
import {connectDB} from "../../../../lib/mongodb"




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

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { message: "Invalid request payload." },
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
        { message: "Role details are missing." },
        { status: 400 }
      );
    }

    if (!appliedDate) {
      return NextResponse.json(
        { message: "Application date is missing." },
        { status: 400 }
      );
    }

    if (fullName.length < 2) {
      return NextResponse.json(
        { message: "Please enter your full name (at least 2 characters)." },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!hasMinPhoneDigits(phone, 10)) {
      return NextResponse.json(
        { message: "Please enter a valid phone number (at least 10 digits)." },
        { status: 400 }
      );
    }

    if (!isValidHttpUrl(portfolioUrl)) {
      return NextResponse.json(
        { message: "Portfolio/GitHub URL must start with http:// or https://." },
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
    });

    return NextResponse.json(
      {
        message: "Application submitted successfully.",
        applicationId: created._id.toString(),
      },
      { status: 201 }
    );
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Database error";
    return NextResponse.json(
      { message: `Failed to save application: ${reason}` },
      { status: 500 }
    );
  }
}