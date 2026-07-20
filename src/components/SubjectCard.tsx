"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { getSubjectMeta } from "@/lib/subjectMeta";
import type { SubjectRecord } from "@/lib/types";
import { TrendingUp, TrendingDown, Minus, ArrowRight } from "lucide-react";

export default function SubjectCard({
  subject,
  index,
}: {
  subject: SubjectRecord;
  index: number;
}) {
  const router = useRouter();
  const meta = getSubjectMeta(subject.subject);
  const latestMarks = subject.latest?.marks;

  const trendIcon =
    subject.trend === "up" ? (
      <TrendingUp className="w-4 h-4 text-emerald-600" />
    ) : subject.trend === "down" ? (
      <TrendingDown className="w-4 h-4 text-rose-500" />
    ) : subject.trend === "same" ? (
      <Minus className="w-4 h-4 text-slate-400" />
    ) : null;

  return (
    <motion.button
      onClick={() => router.push(`/subject/${encodeURIComponent(subject.subject)}`)}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4, ease: "easeOut" }}
      whileHover={{ y: -8, scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className="card-hover-glow group relative text-left glass rounded-2xl p-5 overflow-hidden border border-white/50 hover:border-white/80"
    >
      <div
        className={`absolute -top-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br ${meta.gradient} opacity-20 blur-2xl group-hover:opacity-40 group-hover:scale-110 transition-all duration-300`}
      />
      <div className="relative flex items-start justify-between">
        <div
          className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${meta.gradient} text-white ${meta.glow} ring-4 ring-white/60 group-hover:scale-110 transition-transform duration-300`}
        >
          {meta.icon}
        </div>
        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand group-hover:translate-x-1 transition-all" />
      </div>

      <h3 className="relative mt-4 font-bold font-display text-slate-800 tracking-tight">
        {subject.subject}
      </h3>

      <div className="relative mt-2 flex items-end justify-between">
        <div>
          <p className="text-2xl font-extrabold font-display text-slate-900">
            {latestMarks !== null && latestMarks !== undefined ? latestMarks : "—"}
            <span className="text-sm font-medium text-slate-400"> /100</span>
          </p>
          {subject.latest && (
            <p className="text-xs text-slate-500 mt-0.5">{subject.latest.exam}</p>
          )}
        </div>
        {trendIcon && (
          <div className="flex items-center gap-1 text-xs font-medium">{trendIcon}</div>
        )}
      </div>
    </motion.button>
  );
}
