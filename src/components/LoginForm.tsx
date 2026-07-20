"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ArrowRight, Loader2, AlertCircle } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [gmail, setGmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="text-sm font-semibold text-slate-700 mb-1.5 block">
          Registered Gmail ID
        </label>
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="email"
            required
            autoFocus
            value={gmail}
            onChange={(e) => setGmail(e.target.value)}
            placeholder="yourname@gmail.com"
            className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/70 border border-slate-200 focus:border-brand focus:ring-4 focus:ring-brand/10 outline-none transition-all text-slate-800 placeholder:text-slate-400"
          />
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-start gap-2 text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-3.5 py-3"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-brand to-brand-accent text-white font-semibold shadow-lg shadow-brand/20 hover:shadow-brand/30 transition-shadow disabled:opacity-70"
      >
        {loading ? (
          <>
            <Loader2 className="w-4.5 h-4.5 animate-spin" /> Verifying...
          </>
        ) : (
          <>
            View My Records <ArrowRight className="w-4.5 h-4.5" />
          </>
        )}
      </motion.button>

      <p className="text-xs text-center text-slate-400 pt-1">
        No password needed. Just enter the Gmail ID registered with the school office.
      </p>
    </form>
  );
}
