import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { saveLogo } from "@/lib/admin";

const ALLOWED = ["png", "jpg", "jpeg", "svg", "webp"];

export async function POST(req: NextRequest) {
  if (!getAdminSession()) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "";
  if (!ALLOWED.includes(ext)) {
    return NextResponse.json(
      { error: "Please upload a PNG, JPG, WEBP, or SVG image." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const url = saveLogo(buffer, ext);

  return NextResponse.json({ ok: true, url });
}
