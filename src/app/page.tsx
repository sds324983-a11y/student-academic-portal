import LoginForm from "@/components/LoginForm";
import { getBranding } from "@/lib/branding";
import { GraduationCap, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const { schoolName, logoUrl } = getBranding();

  return (
    <main className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-24 w-72 h-72 bg-brand/20 rounded-full blur-3xl animate-blob" />
      <div className="absolute bottom-1/4 -right-24 w-80 h-80 bg-brand-accent/20 rounded-full blur-3xl animate-blob" />

      <div className="relative w-full max-w-md">
        <div className="flex flex-col items-center text-center mb-8">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={schoolName}
              className="w-16 h-16 rounded-2xl object-contain mb-4 shadow-card bg-white p-2 ring-1 ring-black/5"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand to-brand-accent flex items-center justify-center text-white mb-4 shadow-card">
              <GraduationCap className="w-8 h-8" />
            </div>
          )}
          <h1 className="text-2xl font-extrabold font-display text-slate-900 tracking-tight">
            {schoolName}
          </h1>
          <p className="text-slate-500 mt-1.5 text-sm font-medium">
            Student Academic Portal
          </p>
        </div>

        <div className="glass rounded-3xl shadow-glass border border-white/50 p-7 sm:p-9">
          <LoginForm />
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-6 text-xs text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          Your records are private and only visible to you.
        </div>

        <div className="text-center mt-4">
          <Link
            href="/admin/login"
            className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
          >
            School Administrator? Sign in here
          </Link>
        </div>
      </div>
    </main>
  );
}
