"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  Megaphone,
  Trash2,
  LogOut,
  RefreshCw,
  Users,
  Loader2,
} from "lucide-react";
import type { AdminStatus } from "@/lib/types";

export default function AdminPanelClient() {
  const router = useRouter();
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [excelBusy, setExcelBusy] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);
  const [excelMsg, setExcelMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [logoMsg, setLogoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [annBusy, setAnnBusy] = useState(false);

  const excelInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  async function loadStatus() {
    setLoading(true);
    const res = await fetch("/api/admin/status", { cache: "no-store" });
    if (res.ok) setStatus(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    loadStatus();
  }, []);

  async function handleExcelUpload(file: File) {
    setExcelBusy(true);
    setExcelMsg(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload-excel", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) {
      setExcelMsg({ ok: false, text: data.error || "Upload failed." });
    } else {
      setExcelMsg({
        ok: true,
        text: `Uploaded successfully — ${data.studentCount} student record(s) detected.`,
      });
      loadStatus();
    }
    setExcelBusy(false);
  }

  async function handleLogoUpload(file: File) {
    setLogoBusy(true);
    setLogoMsg(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload-logo", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) {
      setLogoMsg({ ok: false, text: data.error || "Upload failed." });
    } else {
      setLogoMsg({ ok: true, text: "Logo updated successfully." });
      loadStatus();
    }
    setLogoBusy(false);
  }

  async function handleAddAnnouncement() {
    if (!announcement.trim()) return;
    setAnnBusy(true);
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: announcement }),
    });
    if (res.ok) {
      setAnnouncement("");
      loadStatus();
    }
    setAnnBusy(false);
  }

  async function handleDeleteAnnouncement(id: string) {
    await fetch(`/api/admin/announcements?id=${id}`, { method: "DELETE" });
    loadStatus();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 glass border-b border-white/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center text-white text-sm font-bold">
              A
            </div>
            <span className="font-bold text-slate-800">Admin Panel</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-rose-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-rose-50"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Status overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatTile
            icon={<Users className="w-4.5 h-4.5" />}
            label="Students"
            value={loading ? "…" : status?.studentCount ?? 0}
          />
          <StatTile
            icon={<FileSpreadsheet className="w-4.5 h-4.5" />}
            label="Excel File"
            value={loading ? "…" : status?.excelUploaded ? "Active" : "Missing"}
            tone={status?.excelUploaded ? "good" : "bad"}
          />
          <StatTile
            icon={<ImageIcon className="w-4.5 h-4.5" />}
            label="School Logo"
            value={loading ? "…" : status?.logoUploaded ? "Set" : "None"}
            tone={status?.logoUploaded ? "good" : "neutral"}
          />
          <StatTile
            icon={<Megaphone className="w-4.5 h-4.5" />}
            label="Announcements"
            value={loading ? "…" : status?.announcements?.length ?? 0}
          />
        </div>

        {/* Excel upload */}
        <Panel
          title="Student Records (Excel)"
          description="Upload the .xlsx file exported from your records system. New exam columns are detected automatically — no code changes needed."
          icon={<FileSpreadsheet className="w-5 h-5" />}
        >
          <input
            ref={excelInputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleExcelUpload(e.target.files[0])}
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => excelInputRef.current?.click()}
              disabled={excelBusy}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold shadow-md shadow-brand/20 hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {excelBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {status?.excelUploaded ? "Replace File" : "Upload File"}
            </button>
            <button
              onClick={loadStatus}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-white/60 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh status
            </button>
          </div>

          {status?.excelFileName && (
            <p className="text-xs text-slate-500 mt-3">
              Current file: <span className="font-medium">{status.excelFileName}</span>
              {status.excelUpdatedAt && (
                <> · Updated {new Date(status.excelUpdatedAt).toLocaleString()}</>
              )}
            </p>
          )}

          {excelMsg && <StatusMessage ok={excelMsg.ok} text={excelMsg.text} />}

          {status?.detectedSubjects && status.detectedSubjects.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 mb-2">
                Subject cards that will be shown to students (auto-detected, in
                sheet order):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {status.detectedSubjects.map((s) => (
                  <span
                    key={s}
                    className="text-xs font-semibold px-2.5 py-1 rounded-md bg-brand/10 text-brand-dark"
                  >
                    {s}
                    {status.detectedSubjectColumns?.[s] && (
                      <span className="ml-1 text-brand/60 font-normal">
                        · {status.detectedSubjectColumns[s].length} exam
                        {status.detectedSubjectColumns[s].length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}

          {status?.headers && status.headers.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 mb-2">
                All detected columns in the sheet:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {status.headers.map((h) => (
                  <span
                    key={h}
                    className="text-xs px-2 py-1 rounded-md bg-slate-100 text-slate-600"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Panel>

        {/* Logo upload */}
        <Panel
          title="School Branding"
          description="Upload your school logo. It will appear on the login page, header, dashboard, and any generated marksheets."
          icon={<ImageIcon className="w-5 h-5" />}
        >
          <input
            ref={logoInputRef}
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.svg"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleLogoUpload(e.target.files[0])}
          />
          <div className="flex flex-wrap items-center gap-4">
            {status?.logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={status.logoUrl}
                alt="School logo"
                className="w-14 h-14 rounded-xl object-contain bg-white border border-slate-100 p-1.5"
              />
            )}
            <button
              onClick={() => logoInputRef.current?.click()}
              disabled={logoBusy}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold shadow-md hover:bg-slate-800 transition-colors disabled:opacity-60"
            >
              {logoBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {status?.logoUploaded ? "Replace Logo" : "Upload Logo"}
            </button>
          </div>
          {logoMsg && <StatusMessage ok={logoMsg.ok} text={logoMsg.text} />}
        </Panel>

        {/* Announcements */}
        <Panel
          title="Announcements"
          description="Publish a short message that appears at the top of every student's dashboard."
          icon={<Megaphone className="w-5 h-5" />}
        >
          <div className="flex gap-2">
            <input
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              placeholder="e.g. Term 2 exams begin on 15th August."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/70 border border-slate-200 focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none text-sm"
            />
            <button
              onClick={handleAddAnnouncement}
              disabled={annBusy || !announcement.trim()}
              className="px-4 py-2.5 rounded-xl bg-brand text-white text-sm font-semibold disabled:opacity-50"
            >
              Publish
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {status?.announcements?.map((a) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/60 border border-white/60"
              >
                <div>
                  <p className="text-sm text-slate-700">{a.message}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteAnnouncement(a.id)}
                  className="text-slate-400 hover:text-rose-600 transition-colors shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
            {status?.announcements?.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">
                No announcements published yet.
              </p>
            )}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Panel({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-6 border border-white/50"
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-brand-accent text-white flex items-center justify-center shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="font-bold text-slate-800">{title}</h2>
          <p className="text-sm text-slate-500 mt-0.5">{description}</p>
        </div>
      </div>
      {children}
    </motion.section>
  );
}

function StatTile({
  icon,
  label,
  value,
  tone = "neutral",
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  tone?: "good" | "bad" | "neutral";
}) {
  const toneClass =
    tone === "good" ? "text-emerald-600" : tone === "bad" ? "text-rose-500" : "text-slate-700";
  return (
    <div className="glass rounded-2xl p-4 border border-white/50">
      <div className="flex items-center gap-2 text-slate-400 mb-2">
        {icon}
        <span className="text-xs font-semibold">{label}</span>
      </div>
      <p className={`text-xl font-extrabold ${toneClass}`}>{value}</p>
    </div>
  );
}

function StatusMessage({ ok, text }: { ok: boolean; text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center gap-2 mt-3 text-sm px-3.5 py-2.5 rounded-xl ${
        ok ? "text-emerald-700 bg-emerald-50" : "text-rose-600 bg-rose-50"
      }`}
    >
      {ok ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
      {text}
    </motion.div>
  );
}
