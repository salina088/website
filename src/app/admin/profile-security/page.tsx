import { redirect } from "next/navigation";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import { connectDB } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import ProfileSecurityClient from "@/components/admin/ProfileSecurityClient";
import type { AdminProfileState } from "@/types/admin";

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
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const query = configuredEmail ? { email: configuredEmail } : {};

  let doc = await Admin.findOne(query)
    .select("-passwordHash")
    .lean<Record<string, unknown> | null>();

  if (!doc && configuredEmail) {
    doc = await Admin.findOne({})
      .select("-passwordHash")
      .lean<Record<string, unknown> | null>();
  }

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
        loginAlertsEnabled:
          typeof doc.loginAlertsEnabled === "boolean"
            ? doc.loginAlertsEnabled
            : true,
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
        loginAlertsEnabled: true,
        twoFactorEnabled: false,
        accountStatus: "Active",
        lastLoginAt: "Dec 18, 2026, 10:24 AM",
      };

  return <ProfileSecurityClient initialAdmin={initialAdmin} />;
}