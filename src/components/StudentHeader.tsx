"use client";

import { motion } from "framer-motion";
import type { StudentRecord } from "@/lib/types";
import AnimatedCounter from "./ui/AnimatedCounter";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("");
}

export default function StudentHeader({ student }: { student: StudentRecord }) {
  const scores = student.subjects
    .map((s) => s.latest?.marks)
    .filter((m): m is number => m !== null && m !== undefined);
  const average = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-2xl p-6 sm:p-8 border border-white/50 relative overflow-hidden"
    >
      <div className="absolute -top-16 -left-16 w-48 h-48 bg-brand/20 rounded-full blur-3xl animate-blob" />
      <div className="absolute -bottom-16 -right-10 w-56 h-56 bg-brand-accent/20 rounded-full blur-3xl animate-blob" />

      <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring" }}
          className="shrink-0 relative"
        >
          <div className="absolute -inset-1.5 rounded-[1.15rem] bg-gradient-to-br from-brand to-brand-accent opacity-40 blur-md" />
          {student.photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={student.photoUrl}
              alt={student.name}
              className="relative w-24 h-24 rounded-2xl object-cover shadow-card border-4 border-white"
            />
          ) : (
            <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-brand to-brand-accent text-white flex items-center justify-center text-3xl font-bold font-display shadow-card border-4 border-white">
              {initials(student.name) || "S"}
            </div>
          )}
        </motion.div>

        <div className="flex-1 text-center sm:text-left">
          <p className="text-sm font-semibold text-brand tracking-wide">Welcome back,</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 mt-0.5 tracking-tight">
            {student.name || "Student"}
          </h1>
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
            <Badge label={`Class ${student.className || "—"}`} />
            <Badge label={`Section ${student.section || "—"}`} />
            <Badge label={`Roll No. ${student.rollNumber || "—"}`} />
          </div>
        </div>

        <div className="flex sm:flex-col gap-6 sm:gap-2 sm:items-end shrink-0">
          <div className="text-center sm:text-right">
            <p className="text-3xl font-extrabold font-display text-gradient">
              <AnimatedCounter value={average} suffix="%" />
            </p>
            <p className="text-xs text-slate-500 font-semibold tracking-wide uppercase">
              Average Score
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Badge({ label }: { label: string }) {
  return (
    <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/80 border border-white text-slate-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
      {label}
    </span>
  );
}
