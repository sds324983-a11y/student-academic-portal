import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";
import { EXCEL_PATH, IDENTITY_COLUMNS, META_PATH } from "./constants";
import type { ExamScore, StudentRecord, SubjectRecord } from "./types";

type RawRow = Record<string, unknown>;

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/\s+/g, " ");
}

function findIdentityHeader(
  headers: string[],
  candidates: string[]
): string | null {
  const normalizedHeaders = headers.map((h) => ({
    original: h,
    norm: normalizeHeader(h),
  }));
  for (const candidate of candidates) {
    const match = normalizedHeaders.find((h) => h.norm === candidate);
    if (match) return match.original;
  }
  return null;
}

/** Reads the workbook fresh from disk every call so updates are picked up instantly. */
function readWorkbook(): XLSX.WorkBook | null {
  if (!fs.existsSync(EXCEL_PATH)) return null;
  const buffer = fs.readFileSync(EXCEL_PATH);
  return XLSX.read(buffer, { type: "buffer", cellDates: true });
}

function getRows(): { rows: RawRow[]; headers: string[] } {
  const wb = readWorkbook();
  if (!wb) return { rows: [], headers: [] };
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows: RawRow[] = XLSX.utils.sheet_to_json(sheet, { defval: null });
  const headers: string[] = rows.length
    ? Object.keys(rows[0] as object)
    : (XLSX.utils.sheet_to_json(sheet, { header: 1 })[0] as string[]) || [];
  return { rows, headers };
}

/**
 * Every column that ISN'T an identity column (name, gmail, class, section,
 * roll number, remarks, photo) is treated as score data. Columns are grouped
 * into subjects by their text before " - ", e.g. "Mathematics - Term 1" and
 * "Mathematics - Term 2" both belong to the "Mathematics" subject. A column
 * with no " - " (e.g. just "Mathematics") becomes its own single-exam subject.
 * Grouping is case-insensitive ("Mathematics" and "MATHEMATICS - Term 2" merge
 * into one subject, keyed by whichever casing appeared first) so a stray typo
 * in one column's casing never creates a duplicate subject card. This means
 * admins can add a brand new subject just by adding a new column in Excel —
 * no code changes needed anywhere, and a subject can carry any number of exams.
 */
function buildSubjectGroups(
  headers: string[],
  excludeHeaders: Set<string>
): Map<string, string[]> {
  const map = new Map<string, string[]>(); // key: normalized subject name
  const displayNames = new Map<string, string>(); // key: normalized -> first-seen display casing

  for (const h of headers) {
    if (excludeHeaders.has(h)) continue;
    const trimmed = h.trim();
    if (!trimmed) continue;
    const subjectName = trimmed.includes(" - ")
      ? trimmed.split(" - ")[0].trim()
      : trimmed;
    if (!subjectName) continue;

    const key = normalizeHeader(subjectName);
    if (!map.has(key)) {
      map.set(key, []);
      displayNames.set(key, subjectName);
    }
    map.get(key)!.push(h);
  }

  const result = new Map<string, string[]>();
  map.forEach((columns, key) => result.set(displayNames.get(key)!, columns));
  return result;
}

function toNumberOrNull(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

function buildSubjectRecord(
  subject: string,
  columns: string[],
  row: RawRow
): SubjectRecord {
  const scores: ExamScore[] = columns.map((col) => {
    const norm = normalizeHeader(col);
    const subjectNorm = normalizeHeader(subject);
    const examName =
      norm === subjectNorm ? "Marks" : col.split(" - ").slice(1).join(" - ").trim();
    return { exam: examName || "Marks", marks: toNumberOrNull(row[col]) };
  });

  const withMarks = scores.filter((s) => s.marks !== null);
  const latest = withMarks.length ? withMarks[withMarks.length - 1] : null;
  const previous = withMarks.length > 1 ? withMarks[withMarks.length - 2] : null;

  let trend: SubjectRecord["trend"] = "n/a";
  if (latest && previous) {
    if (latest.marks! > previous.marks!) trend = "up";
    else if (latest.marks! < previous.marks!) trend = "down";
    else trend = "same";
  }

  return { subject, scores, latest, previous, trend };
}

function rowToStudent(row: RawRow, headers: string[]): StudentRecord {
  const nameCol = findIdentityHeader(headers, IDENTITY_COLUMNS.name);
  const gmailCol = findIdentityHeader(headers, IDENTITY_COLUMNS.gmail);
  const classCol = findIdentityHeader(headers, IDENTITY_COLUMNS.className);
  const sectionCol = findIdentityHeader(headers, IDENTITY_COLUMNS.section);
  const rollCol = findIdentityHeader(headers, IDENTITY_COLUMNS.rollNumber);
  const remarksCol = findIdentityHeader(headers, IDENTITY_COLUMNS.remarks);
  const photoCol = findIdentityHeader(headers, IDENTITY_COLUMNS.photo);

  const identityHeaders = new Set(
    [nameCol, gmailCol, classCol, sectionCol, rollCol, remarksCol, photoCol].filter(
      (h): h is string => !!h
    )
  );

  const subjectGroups = buildSubjectGroups(headers, identityHeaders);
  const subjects: SubjectRecord[] = Array.from(subjectGroups.entries()).map(
    ([subject, columns]) => buildSubjectRecord(subject, columns, row)
  );

  return {
    name: nameCol ? String(row[nameCol] ?? "").trim() : "",
    gmail: gmailCol ? String(row[gmailCol] ?? "").trim().toLowerCase() : "",
    className: classCol ? String(row[classCol] ?? "").trim() : "",
    section: sectionCol ? String(row[sectionCol] ?? "").trim() : "",
    rollNumber: rollCol ? String(row[rollCol] ?? "").trim() : "",
    photoUrl: photoCol && row[photoCol] ? String(row[photoCol]).trim() : null,
    remarks: remarksCol ? String(row[remarksCol] ?? "").trim() : "",
    subjects,
  };
}

/**
 * Looks up a single student by gmail. This is the ONLY function API routes
 * should use to answer a logged-in request — it never returns the full sheet.
 */
export function findStudentByGmail(gmail: string): StudentRecord | null {
  const target = gmail.trim().toLowerCase();
  if (!target) return null;
  const { rows, headers } = getRows();
  if (!rows.length) return null;

  const gmailCol = findIdentityHeader(headers, IDENTITY_COLUMNS.gmail);
  if (!gmailCol) return null;

  const row = rows.find(
    (r) => String(r[gmailCol] ?? "").trim().toLowerCase() === target
  );
  if (!row) return null;

  return rowToStudent(row, headers);
}

/** Admin-only: counts + validity, never returns row contents to the frontend. */
export function getWorkbookSummary(): {
  studentCount: number;
  headers: string[];
  detectedSubjects: string[];
  detectedSubjectColumns: Record<string, string[]>;
} {
  const { rows, headers } = getRows();

  const nameCol = findIdentityHeader(headers, IDENTITY_COLUMNS.name);
  const gmailCol = findIdentityHeader(headers, IDENTITY_COLUMNS.gmail);
  const classCol = findIdentityHeader(headers, IDENTITY_COLUMNS.className);
  const sectionCol = findIdentityHeader(headers, IDENTITY_COLUMNS.section);
  const rollCol = findIdentityHeader(headers, IDENTITY_COLUMNS.rollNumber);
  const remarksCol = findIdentityHeader(headers, IDENTITY_COLUMNS.remarks);
  const photoCol = findIdentityHeader(headers, IDENTITY_COLUMNS.photo);
  const identityHeaders = new Set(
    [nameCol, gmailCol, classCol, sectionCol, rollCol, remarksCol, photoCol].filter(
      (h): h is string => !!h
    )
  );

  const map = buildSubjectGroups(headers, identityHeaders);
  const detectedSubjectColumns: Record<string, string[]> = {};
  map.forEach((v, k) => (detectedSubjectColumns[k] = v));

  return {
    studentCount: rows.length,
    headers,
    detectedSubjects: Array.from(map.keys()),
    detectedSubjectColumns,
  };
}

export function excelFileExists(): boolean {
  return fs.existsSync(EXCEL_PATH);
}

export function readMeta(): { fileName: string | null; updatedAt: string | null } {
  try {
    if (!fs.existsSync(META_PATH)) return { fileName: null, updatedAt: null };
    return JSON.parse(fs.readFileSync(META_PATH, "utf-8"));
  } catch {
    return { fileName: null, updatedAt: null };
  }
}

export function writeMeta(fileName: string) {
  fs.mkdirSync(path.dirname(META_PATH), { recursive: true });
  fs.writeFileSync(
    META_PATH,
    JSON.stringify({ fileName, updatedAt: new Date().toISOString() }, null, 2)
  );
}
