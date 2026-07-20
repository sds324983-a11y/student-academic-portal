import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import AdminPanelClient from "@/components/AdminPanelClient";

export default function AdminPage() {
  const session = getAdminSession();
  if (!session) redirect("/admin/login");

  return <AdminPanelClient />;
}
