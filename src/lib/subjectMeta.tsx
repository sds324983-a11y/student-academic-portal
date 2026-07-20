import { BookOpenText, Calculator, FlaskConical, Globe2, Languages, GraduationCap } from "lucide-react";
import type { ReactNode } from "react";

interface SubjectMeta {
  icon: ReactNode;
  gradient: string;
  glow: string;
}

const META: Record<string, SubjectMeta> = {
  Tamil: {
    icon: <Languages className="w-7 h-7" />,
    gradient: "from-rose-500 to-orange-400",
    glow: "shadow-[0_8px_30px_-6px_rgba(244,63,94,0.45)]",
  },
  English: {
    icon: <BookOpenText className="w-7 h-7" />,
    gradient: "from-indigo-500 to-blue-400",
    glow: "shadow-[0_8px_30px_-6px_rgba(99,102,241,0.45)]",
  },
  Mathematics: {
    icon: <Calculator className="w-7 h-7" />,
    gradient: "from-emerald-500 to-teal-400",
    glow: "shadow-[0_8px_30px_-6px_rgba(16,185,129,0.45)]",
  },
  Science: {
    icon: <FlaskConical className="w-7 h-7" />,
    gradient: "from-violet-500 to-purple-400",
    glow: "shadow-[0_8px_30px_-6px_rgba(139,92,246,0.45)]",
  },
  "Social Science": {
    icon: <Globe2 className="w-7 h-7" />,
    gradient: "from-amber-500 to-yellow-400",
    glow: "shadow-[0_8px_30px_-6px_rgba(245,158,11,0.45)]",
  },
};

export function getSubjectMeta(subject: string): SubjectMeta {
  return (
    META[subject] || {
      icon: <GraduationCap className="w-7 h-7" />,
      gradient: "from-slate-500 to-slate-400",
      glow: "shadow-[0_8px_30px_-6px_rgba(100,116,139,0.45)]",
    }
  );
}
