// Kept in its own file with ZERO Node.js built-in imports (no 'path', 'fs', etc.)
// so it is safe to import from middleware.ts, which runs on the Edge runtime.
// src/lib/constants.ts re-exports these for convenience in Node-only code.

export const SESSION_COOKIE = "sap_session";
export const ADMIN_COOKIE = "sap_admin_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours
