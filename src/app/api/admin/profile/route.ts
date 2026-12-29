import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import type { AdminProfileState } from "@/types/admin";

const ALLOWED_ROLES: AdminProfileState["role"][] = [
  "Administrator",
  "Super Admin",
  "Moderator",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_AVATAR_CHARS = 3_000_000; // ~2MB file as base64 data URL

function isValidAvatarValue(value: string): boolean {
  if (value === "") return true;
  if (value.length > MAX_AVATAR_CHARS) return false;
  if (value.startsWith("data:image/")) {
    return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value);
  }
  return value.startsWith("/") || /^https?:\/\//i.test(value);
}

export async function PATCH(req: Request) {
  try {
    await connectDB();

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const admin = await Admin.findOne();
    if (!admin) {
      return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
    }

    const update: Record<string, unknown> = {};

    if (typeof body.fullName === "string") {
      const fullName = body.fullName.trim();
      if (!fullName) {
        return NextResponse.json({ error: "Full name is required." }, { status: 400 });
      }
      update.fullName = fullName;
    }

    if (typeof body.email === "string") {
      const email = body.email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(email)) {
        return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
      }

      const duplicate = await Admin.findOne({
        email,
        _id: { $ne: admin._id },
      })
        .select("_id")
        .lean();

      if (duplicate) {
        return NextResponse.json(
          { error: "That email address is already in use." },
          { status: 409 }
        );
      }

      update.email = email;
    }

    if (typeof body.phoneNumber === "string") {
      update.phoneNumber = body.phoneNumber.trim();
    }

    if (typeof body.role === "string") {
      if (!ALLOWED_ROLES.includes(body.role as AdminProfileState["role"])) {
        return NextResponse.json({ error: "Invalid role." }, { status: 400 });
      }
      update.role = body.role;
    }

    if (typeof body.bio === "string") {
      update.bio = body.bio.slice(0, 200);
    }

    if (typeof body.avatarUrl === "string") {
      const avatarUrl = body.avatarUrl.trim();
      if (!isValidAvatarValue(avatarUrl)) {
        return NextResponse.json(
          { error: "Invalid or too-large profile image." },
          { status: 400 }
        );
      }
      update.avatarUrl = avatarUrl;
    }

    if (typeof body.loginAlertsEnabled === "boolean") {
      update.loginAlertsEnabled = body.loginAlertsEnabled;
    }

    const updated = await Admin.findByIdAndUpdate(
      admin._id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .select("-passwordHash")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "Failed to update admin profile." }, { status: 500 });
    }

    return NextResponse.json({
      message: "Profile updated successfully.",
      fullName: updated.fullName,
      email: updated.email,
      phoneNumber: updated.phoneNumber ?? "",
      role: updated.role,
      bio: updated.bio ?? "",
      avatarUrl: updated.avatarUrl ?? "",
      loginAlertsEnabled: Boolean(updated.loginAlertsEnabled ?? true),
      twoFactorEnabled: Boolean(updated.twoFactorEnabled),
      accountStatus: updated.accountStatus === "Suspended" ? "Suspended" : "Active",
    });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return NextResponse.json(
        { error: "That email address is already in use." },
        { status: 409 }
      );
    }

    console.error("PATCH /api/admin/profile error:", error);
    return NextResponse.json(
      { error: "Failed to save profile changes." },
      { status: 500 }
    );
  }
}