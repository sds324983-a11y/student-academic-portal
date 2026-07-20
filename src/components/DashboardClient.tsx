"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "./Navbar";
import StudentHeader from "./StudentHeader";
import SubjectCard from "./SubjectCard";
import OverallPerformanceChart from "./OverallPerformanceChart";
import Skeleton from "./ui/Skeleton";
import type { Announcement, StudentRecord } from "@/lib/types";
import { Megaphone, AlertTriangle, LineChart as LineChartIcon } from "lucide-react";

export default function DashboardClient({
  schoolName,
  logoUrl,
}: {
  schoolName: string;
  logoUrl: string | null;
}) {
  const [student, setStudent] = useState<StudentRecord | null>(null);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        // cache: "no-store" ensures a freshly-published announcement (or an
        // updated Excel sheet) is never served from a stale browser/CDN cache.
        const [studentRes, annRes] = await Promise.all([
          fetch("/api/student/me", { cache: "no-store" }),
          fetch("/api/admin/announcements", { cache: "no-store" }),
        ]);
        const studentData = await studentRes.json();
        if (!studentRes.ok) {
          if (mounted) setError(studentData.error || "Could not load your data.");
        } else if (mounted) {
          setStudent(studentData.student);
        }
        if (annRes.ok) {
          const annData = await annRes.json();
          if (mounted) setAnnouncements(annData.announcements || []);
        }
      } catch {
        if (mounted) setError("Network error while loading your dashboard.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen pb-16">
      <Navbar schoolName={schoolName} logoUrl={logoUrl} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {loading && <DashboardSkeleton />}

        {!loading && error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass rounded-2xl p-8 text-center border border-rose-100"
          >
            <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
            <p className="text-slate-700 font-medium">{error}</p>
          </motion.div>
        )}

        {!loading && student && (
          <>
            {announcements.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl p-4 border border-white/50 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand to-brand-accent flex items-center justify-center text-white shrink-0">
                  <Megaphone className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {announcements[0].message}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(announcements[0].createdAt).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </motion.div>
            )}

            <StudentHeader student={student} />

            {student.subjects.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="glass rounded-2xl p-5 sm:p-6 border border-white/50"
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand to-brand-accent flex items-center justify-center text-white shrink-0">
                    <LineChartIcon className="w-4 h-4" />
                  </div>
                  <h2 className="font-bold font-display text-slate-800 heading-underline">
                    Overall Performance
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mb-2 ml-10">
                  All subjects compared across exams
                </p>
                <OverallPerformanceChart subjects={student.subjects} />
              </motion.div>
            )}

            <div>
              <h2 className="text-lg font-bold font-display text-slate-800 mb-4 px-1 heading-underline">
                Subjects
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {student.subjects.map((subject, i) => (
                  <SubjectCard key={subject.subject} subject={subject} index={i} />
                ))}
              </div>
            </div>

            {student.remarks && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass rounded-2xl p-5 border border-white/50"
              >
                <h3 className="text-sm font-bold text-slate-700 mb-1.5">
                  Teacher's Remarks
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{student.remarks}</p>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-40 w-full rounded-2xl" />
      <div>
        <Skeleton className="h-5 w-24 mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
