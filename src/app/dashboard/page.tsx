import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/auth";
import { getBranding } from "@/lib/branding";
import DashboardClient from "@/components/DashboardClient";

export default function DashboardPage() {
  const session = getStudentSession();
  if (!session) redirect("/");

  const { schoolName, logoUrl } = getBranding();
  return <DashboardClient schoolName={schoolName} logoUrl={logoUrl} />;
}
