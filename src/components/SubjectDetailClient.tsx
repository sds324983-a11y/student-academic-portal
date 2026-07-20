"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "./Navbar";
import Skeleton from "./ui/Skeleton";
import PerformanceChart from "./PerformanceChart";
import AnimatedCounter from "./ui/AnimatedCounter";
import { getSubjectMeta } from "@/lib/subjectMeta";
import type { StudentRecord, SubjectRecord } from "@/lib/types";
import { TrendingUp, TrendingDown, Minus, MessageSquareQuote, AlertTriangle } from "lucide-react";

function motivationalMessage(subject: SubjectRecord): string {
  const marks = subject.latest?.marks;
  if (marks === null || marks === undefined) {
    return "No marks recorded yet for this subject. Keep working hard — your first result is on its way!";
  }
  if (subject.trend === "up") {
    return "Great progress! Your score improved since the last exam — keep up the momentum. 🚀";
  }
  if (subject.trend === "down") {
    return "A small dip this time — that's okay. Review the topics you found tricky and you'll bounce back stronger. 💪";
  }
  if (marks >= 90) return "Outstanding performance! You're mastering this subject. 🌟";
  if (marks >= 75) return "Solid work! A little more practice and you'll be at the top. 📈";
  if (marks >= 50) return "You're making progress — steady effort will get you there. 🙌";
  return "Every expert was once a beginner. Focus on the basics and keep practicing. 🌱";
}

export default function SubjectDetailClient({
  schoolName,
  logoUrl,
  subjectName,
}: {
  schoolName: string;
  logoUrl: string | null;
  subjectName: string;
}) {
  const router = useRouter();
  const [student, setStudent] = useState<StudentRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch("/api/student/me")
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (!mounted) return;
        if (!ok) setError(d.error || "Could not load your data.");
        else setStudent(d.student);
      })
      .catch(() => mounted && setError("Network error while loading your data."))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const subject = student?.subjects.find(
    (s) => s.subject.toLowerCase() === subjectName.toLowerCase()
  );
  const meta = getSubjectMeta(subjectName);

  return (
    <div className="min-h-screen pb-16">
      <Navbar
        schoolName={schoolName}
        logoUrl={logoUrl}
        showBack
        onBack={() => router.push("/dashboard")}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {loading && (
          <div className="space-y-6">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        )}

        {!loading && (error || !subject) && (
          <div className="glass rounded-2xl p-8 text-center border border-rose-100">
            <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
            <p className="text-slate-700 font-medium">
              {error || "This subject is not available in your records."}
            </p>
          </div>
        )}

        {!loading && subject && (
          <>
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-6 border border-white/50 flex items-center gap-4"
            >
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${meta.gradient} text-white flex items-center justify-center ${meta.glow}`}
              >
                {meta.icon}
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-slate-900">{subject.subject}</h1>
                <p className="text-sm text-slate-500">
                  {subject.scores.length} exam{subject.scores.length !== 1 ? "s" : ""} recorded
                </p>
              </div>
            </motion.div>

            <div className="grid grid-cols-2 gap-4">
              <StatCard
                label={subject.latest?.exam || "Latest"}
                value={subject.latest?.marks ?? null}
                highlight
              />
              <StatCard
                label={subject.previous?.exam || "Previous"}
                value={subject.previous?.marks ?? null}
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="glass rounded-2xl p-5 sm:p-6 border border-white/50"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-bold text-slate-800">Performance Trend</h2>
                <TrendBadge trend={subject.trend} />
              </div>
              <PerformanceChart scores={subject.scores} color="#4f46e5" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className={`rounded-2xl p-5 sm:p-6 bg-gradient-to-br ${meta.gradient} text-white ${meta.glow}`}
            >
              <p className="text-sm font-semibold opacity-90 mb-1">A note for you</p>
              <p className="text-base font-medium leading-relaxed">
                {motivationalMessage(subject)}
              </p>
            </motion.div>

            {student?.remarks && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
                className="glass rounded-2xl p-5 sm:p-6 border border-white/50"
              >
                <div className="flex items-center gap-2 mb-2">
                  <MessageSquareQuote className="w-4 h-4 text-brand" />
                  <h2 className="font-bold text-slate-800 text-sm">Teacher's Remarks</h2>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{student.remarks}</p>
              </motion.div>
            )}

            {subject.scores.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass rounded-2xl p-5 sm:p-6 border border-white/50"
              >
                <h2 className="font-bold text-slate-800 text-sm mb-3">Exam History</h2>
                <div className="space-y-2">
                  {[...subject.scores].reverse().map((s, i) => (
                    <div
                      key={`${s.exam}-${i}`}
                      className="flex items-center justify-between py-2 px-3 rounded-xl bg-white/60 border border-white/60"
                    >
                      <span className="text-sm text-slate-600">{s.exam}</span>
                      <span className="text-sm font-bold text-slate-800">
                        {s.marks !== null ? `${s.marks}/100` : "Not recorded"}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: number | null;
  highlight?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-5 border ${
        highlight
          ? "bg-gradient-to-br from-brand to-brand-accent text-white border-transparent shadow-lg shadow-brand/20"
          : "glass border-white/50"
      }`}
    >
      <p className={`text-xs font-semibold ${highlight ? "text-white/80" : "text-slate-500"}`}>
        {label}
      </p>
      <p className={`text-3xl font-extrabold mt-1 ${highlight ? "text-white" : "text-slate-900"}`}>
        {value !== null ? <AnimatedCounter value={value} suffix="" /> : "—"}
        <span className={`text-sm font-medium ${highlight ? "text-white/70" : "text-slate-400"}`}>
          {value !== null ? "/100" : ""}
        </span>
      </p>
    </motion.div>
  );
}

function TrendBadge({ trend }: { trend: SubjectRecord["trend"] }) {
  if (trend === "up")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
        <TrendingUp className="w-3.5 h-3.5" /> Improving
      </span>
    );
  if (trend === "down")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
        <TrendingDown className="w-3.5 h-3.5" /> Needs focus
      </span>
    );
  if (trend === "same")
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
        <Minus className="w-3.5 h-3.5" /> Steady
      </span>
    );
  return null;
}
