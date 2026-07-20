import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/constants";
import { findStudentByGmail, excelFileExists } from "@/lib/excel";
import { createToken, expirySeconds } from "@/lib/session";

export async function POST(req: NextRequest) {
  let body: { gmail?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const gmail = (body.gmail || "").trim().toLowerCase();
  if (!gmail || !gmail.includes("@")) {
    return NextResponse.json(
      { error: "Please enter a valid Gmail ID." },
      { status: 400 }
    );
  }

  if (!excelFileExists()) {
    return NextResponse.json(
      { error: "Student records are not available yet. Please contact the school office." },
      { status: 503 }
    );
  }

  const student = findStudentByGmail(gmail);
  if (!student) {
    return NextResponse.json(
      {
        error:
          "We couldn't find a student record for this Gmail ID. Please check for typos or contact the school office.",
      },
      { status: 404 }
    );
  }

  const token = createToken({ gmail: student.gmail, iat: Math.floor(Date.now() / 1000), exp: expirySeconds() });

  const res = NextResponse.json({ ok: true, name: student.name });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
  return res;
}
