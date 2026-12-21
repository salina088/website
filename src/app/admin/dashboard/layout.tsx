import { redirect } from "next/navigation";
import AdminDashboardShell from "./AdminDashboardShell";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdminRequestAuthorized())) {
    redirect("/admin?next=/admin/dashboard");
  }

  return <AdminDashboardShell>{children}</AdminDashboardShell>;
}