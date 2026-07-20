import { redirect } from "next/navigation";
import { getStudentSession } from "@/lib/auth";
import { getBranding } from "@/lib/branding";
import SubjectDetailClient from "@/components/SubjectDetailClient";

export default function SubjectPage({ params }: { params: { subject: string } }) {
  const session = getStudentSession();
  if (!session) redirect("/");

  const { schoolName, logoUrl } = getBranding();
  const subjectName = decodeURIComponent(params.subject);

  return (
    <SubjectDetailClient
      schoolName={schoolName}
      logoUrl={logoUrl}
      subjectName={subjectName}
    />
  );
}
