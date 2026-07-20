import fs from "fs";
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { DATA_DIR, EXCEL_PATH } from "@/lib/constants";
import { getWorkbookSummary, writeMeta } from "@/lib/excel";
import * as XLSX from "xlsx";

export async function POST(req: NextRequest) {
  if (!getAdminSession()) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return NextResponse.json(
      { error: "Only .xlsx files are supported." },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Validate it's a real, readable workbook before overwriting the live file.
  try {
    XLSX.read(buffer, { type: "buffer" });
  } catch {
    return NextResponse.json(
      { error: "This file could not be read as a valid Excel workbook." },
      { status: 400 }
    );
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(EXCEL_PATH, buffer);
  writeMeta(file.name);

  const summary = getWorkbookSummary();
  return NextResponse.json({ ok: true, ...summary });
}
