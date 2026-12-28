import { redirect } from "next/navigation";
import { CmsToastProvider } from "@/components/admin/CmsToastProvider";
import { isAdminRequestAuthorized } from "@/lib/adminAuth";
import AdminDashboardShell from "./AdminDashboardShell";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdminRequestAuthorized())) {
    redirect("/admin?next=/admin/dashboard");
  }

  return (
    <CmsToastProvider>
      <AdminDashboardShell>{children}</AdminDashboardShell>
    </CmsToastProvider>
  );
}