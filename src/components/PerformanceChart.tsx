"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Dot,
} from "recharts";
import type { ExamScore } from "@/lib/types";

export default function PerformanceChart({
  scores,
  color = "#4f46e5",
}: {
  scores: ExamScore[];
  color?: string;
}) {
  const data = scores
    .filter((s) => s.marks !== null)
    .map((s) => ({ name: s.exam, marks: s.marks }));

  if (data.length < 2) {
    return (
      <div className="flex items-center justify-center h-56 text-sm text-slate-400 text-center px-6">
        Not enough exam history yet to plot a trend. Once more exams are added by
        the school, a performance graph will appear here.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity={0.9} />
              <stop offset="100%" stopColor={color} stopOpacity={0.5} />
            </linearGradient>
          </defs>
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
              background: "rgba(255,255,255,0.9)",
              backdropFilter: "blur(8px)",
              fontSize: 13,
            }}
          />
          <Line
            type="monotone"
            dataKey="marks"
            stroke="url(#lineGradient)"
            strokeWidth={3}
            dot={{ r: 5, fill: color, strokeWidth: 2, stroke: "#fff" }}
            activeDot={{ r: 7 }}
            isAnimationActive
            animationDuration={900}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
