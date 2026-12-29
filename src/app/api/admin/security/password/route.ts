import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";

export async function PATCH(req: Request) {
  try {
    await connectDB();

    const body = (await req.json().catch(() => null)) as {
      currentPassword?: unknown;
      newPassword?: unknown;
    } | null;

    const currentPassword =
      typeof body?.currentPassword === "string" ? body.currentPassword : "";
    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { error: "New password must be different from the current password." },
        { status: 400 }
      );
    }

    // Explicitly select passwordHash in case your schema has `select: false`
    const admin = await Admin.findOne().select("+passwordHash password");
    if (!admin) {
      return NextResponse.json(
        { error: "Admin account not found." },
        { status: 404 }
      );
    }

    const existingHash =
      (admin as { passwordHash?: string; password?: string }).passwordHash ??
      (admin as { passwordHash?: string; password?: string }).password;

    if (!existingHash) {
      return NextResponse.json(
        { error: "No password hash configured for this account." },
        { status: 400 }
      );
    }

    const isMatch = await bcrypt.compare(currentPassword, existingHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 401 }
      );
    }

    const nextHash = await bcrypt.hash(newPassword, 12);

    await Admin.findByIdAndUpdate(admin._id, {
      $set: {
        passwordHash: nextHash,
        passwordUpdatedAt: new Date(),
      },
    });

    return NextResponse.json({
      message: "Password updated successfully.",
    });
  } catch (error) {
    console.error("PATCH /api/admin/security/password error:", error);
    return NextResponse.json(
      { error: "Failed to update password." },
      { status: 500 }
    );
  }
}