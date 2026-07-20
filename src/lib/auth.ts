import { cookies } from "next/headers";
import { ADMIN_COOKIE, SESSION_COOKIE } from "./constants";
import { verifyToken } from "./session";
import type { AdminSessionPayload, SessionPayload } from "./types";

export function getStudentSession(): SessionPayload | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifyToken<SessionPayload>(token);
}

export function getAdminSession(): AdminSessionPayload | null {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  return verifyToken<AdminSessionPayload>(token);
}
