import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { findLogoUrl, readAnnouncements } from "@/lib/admin";
import { excelFileExists, getWorkbookSummary, readMeta } from "@/lib/excel";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!getAdminSession()) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }

  const meta = readMeta();
  const exists = excelFileExists();
  const summary = exists
    ? getWorkbookSummary()
    : { studentCount: 0, headers: [], detectedSubjects: [], detectedSubjectColumns: {} };

  return NextResponse.json(
    {
      excelUploaded: exists,
      excelFileName: meta.fileName,
      excelUpdatedAt: meta.updatedAt,
      studentCount: summary.studentCount,
      headers: summary.headers,
      detectedSubjects: summary.detectedSubjects,
      detectedSubjectColumns: summary.detectedSubjectColumns,
      logoUploaded: !!findLogoUrl(),
      logoUrl: findLogoUrl(),
      announcements: readAnnouncements(),
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}
