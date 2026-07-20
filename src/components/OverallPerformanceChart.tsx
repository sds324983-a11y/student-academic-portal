"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import type { SubjectRecord } from "@/lib/types";

// A distinct, high-contrast color per subject line. Cycles if there are more
// subjects than colors (extremely unlikely for a school report card).
const LINE_COLORS = [
  "#4f46e5", // indigo
  "#e11d48", // rose
  "#059669", // emerald
  "#d97706", // amber
  "#7c3aed", // violet
  "#0891b2", // cyan
  "#db2777", // pink
  "#65a30d", // lime
];

interface ChartRow {
  name: string;
  [subject: string]: string | number | null;
}

export default function OverallPerformanceChart({
  subjects,
}: {
  subjects: SubjectRecord[];
}) {
  const withScores = subjects.filter((s) => s.scores.length > 0);
  const maxExams = Math.max(0, ...withScores.map((s) => s.scores.length));

  if (withScores.length === 0 || maxExams < 2) {
    return (
      <div className="flex items-center justify-center h-56 text-sm text-slate-400 text-center px-6">
        Not enough exam history yet to compare subjects. Once more exams are
        added, an overall performance graph will appear here.
      </div>
    );
  }

  const data: ChartRow[] = Array.from({ length: maxExams }).map((_, i) => {
    const label =
      withScores.find((s) => s.scores[i])?.scores[i]?.exam || `Exam ${i + 1}`;
    const row: ChartRow = { name: label };
    withScores.forEach((s) => {
      row[s.subject] = s.scores[i]?.marks ?? null;
    });
    return row;
  });

  return (
    <div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.15)" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              width={32}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.6)",
                background: "rgba(255,255,255,0.95)",
                backdropFilter: "blur(8px)",
                fontSize: 13,
              }}
            />
            {withScores.map((s, i) => (
              <Line
                key={s.subject}
                type="monotone"
                dataKey={s.subject}
                stroke={LINE_COLORS[i % LINE_COLORS.length]}
                strokeWidth={2.5}
                dot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
                activeDot={{ r: 6 }}
                connectNulls
                isAnimationActive
                animationDuration={900}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Custom legend, styled to match the glass UI instead of Recharts' default */}
      <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center mt-2 pt-3 border-t border-slate-100">
        {withScores.map((s, i) => (
          <div key={s.subject} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: LINE_COLORS[i % LINE_COLORS.length] }}
            />
            <span className="text-xs font-medium text-slate-600">{s.subject}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
