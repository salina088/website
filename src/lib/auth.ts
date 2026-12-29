import { NextResponse } from "next/server";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";

/**
 * Checks if the incoming request has a valid session cookie
 * issued by your friend's /api/admin/auth route.
 */
export async function isAuthenticated(): Promise<boolean> {
  return await isAdminRequestAuthorized();
}

/**
 * Guard for API routes (/api/admin/profile, /password, /twofactor).
 * Returns a 401 NextResponse if unauthorized, or null if valid.
 */
export async function requireAdminAuth() {
  const authorized = await isAdminRequestAuthorized();
  if (!authorized) {
    return NextResponse.json(
      { error: "Unauthorized. Please log in to the admin dashboard." },
      { status: 401 }
    );
  }
  return null;
}

/**
 * Fetches the active admin profile from MongoDB after verifying auth.
 */
export async function getAuthenticatedAdminProfile() {
  const authorized = await isAdminRequestAuthorized();
  if (!authorized) return null;

  await connectDB();
  const query = process.env.ADMIN_EMAIL
    ? { email: process.env.ADMIN_EMAIL.trim().toLowerCase() }
    : {};

  return await Admin.findOne(query).select("-passwordHash").lean();
}