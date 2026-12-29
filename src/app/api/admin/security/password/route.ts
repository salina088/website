import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const currentPassword =
      typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current and new passwords are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const admin = await Admin.findOne();
    if (!admin) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    if (!admin.passwordHash) {
      return NextResponse.json(
        { error: "Account has no password hash configured" },
        { status: 400 }
      );
    }

    const matches = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!matches) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 401 }
      );
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    await admin.save();

    return NextResponse.json({
      message: "Password changes published to MongoDB.",
    });
  } catch (err) {
    console.error("PATCH /api/admin/security/password error:", err);
    return NextResponse.json(
      { error: "Failed to update password" },
      { status: 500 }
    );
  }
}