import { findLogoUrl } from "./admin";

export function getBranding() {
  return {
    schoolName: process.env.NEXT_PUBLIC_SCHOOL_NAME || "Greenwood International School",
    logoUrl: findLogoUrl(),
  };
}
