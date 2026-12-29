import { redirect } from "next/navigation";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import ProfileSecurityClient from "@/components/admin/ProfileSecurityClient";
import type { AdminProfileState } from "@/components/admin/ProfileInformationCard";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES: AdminProfileState["role"][] = [
  "Administrator",
  "Super Admin",
  "Moderator",
];

export default async function AdminProfileSecurityPage() {
  const authorized = await isAdminRequestAuthorized();
  if (!authorized) {
    redirect("/admin/login");
  }

  await connectDB();
  const query = process.env.ADMIN_EMAIL
    ? { email: process.env.ADMIN_EMAIL.trim().toLowerCase() }
    : {};

  const doc = await Admin.findOne(query)
    .select("-passwordHash")
    .lean<Record<string, unknown> | null>();

  const rawRole = typeof doc?.role === "string" ? doc.role : "";
  const role: AdminProfileState["role"] = ALLOWED_ROLES.includes(
    rawRole as AdminProfileState["role"]
  )
    ? (rawRole as AdminProfileState["role"])
    : "Administrator";

  const accountStatus: AdminProfileState["accountStatus"] =
    doc?.accountStatus === "Suspended" ? "Suspended" : "Active";

  const rawLastLogin = doc?.lastLoginAt;
  const lastLoginAt =
    rawLastLogin instanceof Date ||
    typeof rawLastLogin === "string" ||
    typeof rawLastLogin === "number"
      ? new Date(rawLastLogin).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      : "Dec 18, 2026, 10:24 AM";

  const initialAdmin: AdminProfileState = doc
    ? {
        fullName: typeof doc.fullName === "string" ? doc.fullName : "System Admin",
        email: typeof doc.email === "string" ? doc.email : "admin@synthbit.com",
        phoneNumber: typeof doc.phoneNumber === "string" ? doc.phoneNumber : "",
        role,
        bio: typeof doc.bio === "string" ? doc.bio : "",
        avatarUrl: typeof doc.avatarUrl === "string" ? doc.avatarUrl : "",
        twoFactorEnabled: Boolean(doc.twoFactorEnabled),
        accountStatus,
        lastLoginAt,
      }
    : {
        fullName: "System Admin",
        email: "admin@synthbit.com",
        phoneNumber: "+977 9851234567",
        role: "Administrator",
        bio: "System administrator for SynthBit Technology Pvt. Ltd. Managing content, users and website operations.",
        avatarUrl: "",
        twoFactorEnabled: false,
        accountStatus: "Active",
        lastLoginAt: "Dec 18, 2026, 10:24 AM",
      };

  return <ProfileSecurityClient initialAdmin={initialAdmin} />;
}
