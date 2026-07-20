import fs from "fs";
import path from "path";
import crypto from "crypto";
import { ANNOUNCEMENTS_PATH, DATA_DIR, LOGO_DIR } from "./constants";
import type { Announcement } from "./types";

export function readAnnouncements(): Announcement[] {
  try {
    if (!fs.existsSync(ANNOUNCEMENTS_PATH)) return [];
    return JSON.parse(fs.readFileSync(ANNOUNCEMENTS_PATH, "utf-8"));
  } catch {
    return [];
  }
}

export function addAnnouncement(message: string): Announcement[] {
  const list = readAnnouncements();
  const entry: Announcement = {
    id: crypto.randomUUID(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };
  const updated = [entry, ...list].slice(0, 20);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(ANNOUNCEMENTS_PATH, JSON.stringify(updated, null, 2));
  return updated;
}

export function deleteAnnouncement(id: string): Announcement[] {
  const list = readAnnouncements().filter((a) => a.id !== id);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(ANNOUNCEMENTS_PATH, JSON.stringify(list, null, 2));
  return list;
}

export function findLogoUrl(): string | null {
  if (!fs.existsSync(LOGO_DIR)) return null;
  const files = fs.readdirSync(LOGO_DIR).filter((f) => f.startsWith("logo."));
  if (!files.length) return null;
  return `/branding/${files[0]}`;
}

export function saveLogo(buffer: Buffer, extension: string): string {
  fs.mkdirSync(LOGO_DIR, { recursive: true });
  // Remove any previous logo files first (any extension).
  if (fs.existsSync(LOGO_DIR)) {
    for (const f of fs.readdirSync(LOGO_DIR)) {
      if (f.startsWith("logo.")) fs.unlinkSync(path.join(LOGO_DIR, f));
    }
  }
  const fileName = `logo.${extension}`;
  fs.writeFileSync(path.join(LOGO_DIR, fileName), buffer);
  return `/branding/${fileName}`;
}
