import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";

export async function GET() {
  try {
    await connectDB();
    const admin = await Admin.findOne().select("-passwordHash").lean();

    if (!admin) {
      return NextResponse.json({ error: "Admin record not found" }, { status: 404 });
    }

    return NextResponse.json({ admin });
  } catch {
    return NextResponse.json({ error: "Failed to load admin profile" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const fullName = String(body.fullName ?? "").trim();
    const phoneNumber = String(body.phoneNumber ?? "").trim();
    const role = body.role;
    const bio = String(body.bio ?? "").slice(0, 200);
    const avatarUrl = typeof body.avatarUrl === "string" ? body.avatarUrl : undefined;

    if (!fullName) {
      return NextResponse.json({ error: "Full name is required" }, { status: 400 });
    }

    const updateDoc: Record<string, unknown> = {
      fullName,
      phoneNumber,
      role,
      bio,
    };

    if (avatarUrl !== undefined) {
      if (avatarUrl.startsWith("data:image/") && avatarUrl.length > 3_800_000) {
        return NextResponse.json({ error: "Image must be 2MB or smaller" }, { status: 400 });
      }
      updateDoc.avatarUrl = avatarUrl;
    }

    const updated = await Admin.findOneAndUpdate({}, updateDoc, {
      new: true,
      runValidators: true,
    }).select("-passwordHash");

    if (!updated) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    return NextResponse.json({ admin: updated, message: "Profile changes published to MongoDB." });
  } catch {
    return NextResponse.json({ error: "Failed to update profile" }, { status: 500 });
  }
}