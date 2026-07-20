import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { findStudentByGmail } from "@/lib/excel";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = getStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  // Always re-read the sheet fresh so edits to the Excel file appear instantly,
  // and always re-derive from gmail rather than trusting any cached row.
  const student = findStudentByGmail(session.gmail);
  if (!student) {
    return NextResponse.json(
      { error: "Your record is no longer available. Please contact the school office." },
      { status: 404 }
    );
  }

  return NextResponse.json({ student });
}
