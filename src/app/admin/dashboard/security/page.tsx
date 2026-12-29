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

function formatLastLogin(value: unknown): string {
  if (!value) return "Dec 18, 2026, 10:24 AM";
  const parsed = new Date(value as string | number | Date);
  if (Number.isNaN(parsed.getTime())) return "Dec 18, 2026, 10:24 AM";
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminProfileSecurityPage() {
  await connectDB();
  const doc = await Admin.findOne().select("-passwordHash").lean();

  const role: AdminProfileState["role"] =
    doc && ALLOWED_ROLES.includes(doc.role as AdminProfileState["role"])
      ? (doc.role as AdminProfileState["role"])
      : "Administrator";

  const accountStatus: AdminProfileState["accountStatus"] =
    doc?.accountStatus === "Suspended" ? "Suspended" : "Active";

  const initialAdmin: AdminProfileState = doc
    ? {
        fullName: doc.fullName ?? "System Admin",
        email: doc.email ?? "admin@synthbit.com",
        phoneNumber: doc.phoneNumber ?? "",
        role,
        bio: doc.bio ?? "",
        avatarUrl: doc.avatarUrl ?? "",
        twoFactorEnabled: Boolean(doc.twoFactorEnabled),
        accountStatus,
        lastLoginAt: formatLastLogin(doc.lastLoginAt),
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