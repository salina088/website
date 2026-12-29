import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import { requireAdminAuth } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  try {
    const unauthorized = await requireAdminAuth();
    if (unauthorized) return unauthorized;

    const body = await req.json().catch(() => null);
    if (typeof body?.enabled !== "boolean") {
      return NextResponse.json(
        { error: "Invalid 2FA toggle payload." },
        { status: 400 }
      );
    }

    const enabled = body.enabled;

    await connectDB();
    const query = process.env.ADMIN_EMAIL
      ? { email: process.env.ADMIN_EMAIL.trim().toLowerCase() }
      : {};

    const admin = await Admin.findOneAndUpdate(
      query,
      {
        $set: { twoFactorEnabled: enabled },
        $push: {
          securityLogs: {
            $each: [
              {
                type: "twofactor",
                title: enabled ? "2FA enabled" : "2FA disabled",
                subtitle: enabled
                  ? "Two-factor authentication was turned on."
                  : "Two-factor authentication was turned off.",
                badge: "Completed",
                createdAt: new Date(),
              },
            ],
            $slice: -25,
          },
        },
      },
      { new: true }
    ).select("-passwordHash");

    if (!admin) {
      return NextResponse.json({ error: "Admin not found" }, { status: 404 });
    }

    return NextResponse.json({
      twoFactorEnabled: admin.twoFactorEnabled,
      message: admin.twoFactorEnabled ? "2FA Enabled" : "2FA Disabled",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update 2FA setting" },
      { status: 500 }
    );
  }
}