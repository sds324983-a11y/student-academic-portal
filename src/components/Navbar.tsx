"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { LogOut, ArrowLeft } from "lucide-react";

export default function Navbar({
  schoolName,
  logoUrl,
  showBack = false,
  onBack,
}: {
  schoolName: string;
  logoUrl: string | null;
  showBack?: boolean;
  onBack?: () => void;
}) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-30 glass border-b border-white/50"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={onBack ?? (() => router.back())}
              className="p-2 -ml-2 rounded-lg hover:bg-white/60 transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-slate-600" />
            </button>
          )}
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={schoolName}
              className="w-10 h-10 rounded-xl object-contain bg-white/80 p-1 shadow-sm ring-1 ring-black/5"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand to-brand-accent flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {schoolName?.[0] || "S"}
            </div>
          )}
          <span className="font-bold font-display text-slate-800 tracking-tight hidden sm:inline">
            {schoolName}
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-rose-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-rose-50"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </motion.header>
  );
}
