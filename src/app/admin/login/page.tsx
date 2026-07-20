import AdminLoginForm from "@/components/AdminLoginForm";
import { getBranding } from "@/lib/branding";
import { ShieldCheck } from "lucide-react";

export default function AdminLoginPage() {
  const { schoolName, logoUrl } = getBranding();

  return (
    <main className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-1/4 -left-24 w-72 h-72 bg-brand/20 rounded-full blur-3xl animate-blob" />
      <div className="absolute bottom-1/4 -right-24 w-80 h-80 bg-brand-accent/20 rounded-full blur-3xl animate-blob" />

      <div className="relative w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={schoolName}
              className="w-14 h-14 rounded-2xl object-contain mb-4 shadow-card bg-white p-2"
            />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center text-white mb-4 shadow-card">
              <ShieldCheck className="w-7 h-7" />
            </div>
          )}
          <h1 className="text-xl font-extrabold text-slate-900">Admin Panel</h1>
          <p className="text-slate-500 mt-1 text-sm">{schoolName}</p>
        </div>

        <div className="glass rounded-3xl shadow-glass border border-white/50 p-7">
          <AdminLoginForm />
        </div>
      </div>
    </main>
  );
}
