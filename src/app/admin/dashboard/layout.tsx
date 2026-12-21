import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminDashboardShell from "./AdminDashboardShell";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("synthbit_admin_session")?.value;

  if (!token) {
    redirect("/admin?next=/admin/dashboard");
  }

  return <AdminDashboardShell>{children}</AdminDashboardShell>;
}