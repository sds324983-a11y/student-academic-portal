export interface ExamScore {
  exam: string;
  marks: number | null;
}

export interface SubjectRecord {
  subject: string;
  scores: ExamScore[]; // in column order, left → right (oldest → latest)
  latest: ExamScore | null;
  previous: ExamScore | null;
  trend: "up" | "down" | "same" | "n/a";
}

export interface StudentRecord {
  name: string;
  gmail: string;
  className: string;
  section: string;
  rollNumber: string;
  photoUrl: string | null;
  remarks: string;
  subjects: SubjectRecord[];
}

export interface AdminStatus {
  excelUploaded: boolean;
  excelFileName: string | null;
  excelUpdatedAt: string | null;
  studentCount: number;
  headers: string[];
  detectedSubjects: string[];
  detectedSubjectColumns: Record<string, string[]>;
  logoUploaded: boolean;
  logoUrl: string | null;
  announcements: Announcement[];
}

export interface Announcement {
  id: string;
  message: string;
  createdAt: string;
}

export interface SessionPayload {
  gmail: string;
  iat: number;
  exp: number;
}

export interface AdminSessionPayload {
  admin: true;
  iat: number;
  exp: number;
}
