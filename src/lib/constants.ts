import path from "path";

// Subjects are now fully dynamic: any Excel column that isn't recognized as an
// identity column (name, gmail, class, section, roll, remarks, photo) becomes
// its own subject card. Columns named "<Subject> - <Exam Name>" are grouped
// together under that subject; a plain column becomes a single-exam subject.
// See buildSubjectGroups() in excel.ts for the grouping logic.

// Non-subject / identity columns we recognize by common header spellings.
export const IDENTITY_COLUMNS = {
  name: ["student name", "name"],
  gmail: ["gmail id", "gmail", "email", "email id"],
  className: ["class", "std", "grade"],
  section: ["section", "sec"],
  rollNumber: ["roll number", "roll no", "roll no.", "rollno"],
  remarks: ["teacher remarks", "remarks", "teacher comment", "comments"],
  photo: ["photo", "photo url", "photo link", "image", "image url"],
};

export const DATA_DIR = path.join(process.cwd(), "data");
export const EXCEL_PATH = path.join(DATA_DIR, "students.xlsx");
export const LOGO_DIR = path.join(process.cwd(), "public", "branding");
export const META_PATH = path.join(DATA_DIR, "meta.json");
export const ANNOUNCEMENTS_PATH = path.join(DATA_DIR, "announcements.json");

// Re-exported from the edge-safe cookies.ts so existing Node-only imports
// of these three constants from "@/lib/constants" keep working unchanged.
export { SESSION_COOKIE, ADMIN_COOKIE, SESSION_MAX_AGE_SECONDS } from "./cookies";
