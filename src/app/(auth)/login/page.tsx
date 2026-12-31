import { Suspense } from "react";
import { CheckCircle2, GraduationCap } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <div className="flex flex-col justify-between bg-slate-900 p-8 text-white sm:p-12 lg:col-span-5">
        <div>
          <div className="inline-flex items-center gap-2.5 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Grad School PM — Raditya
            </span>
          </div>

          <div className="mt-12 space-y-4">
            <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight">
              Pusat Riset, Persiapan, &amp; Manajemen Aplikasi S2/S3 Berbeasiswa Penuh
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-slate-300">
              Dirancang untuk jendela keberangkatan pertengahan 2027 hingga Fall 2028
              dengan prioritas KAUST, Timur Tengah, Australia, dan Eropa.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            {[
              "Deadline aktif tertaut sumber resmi, tanggal verifikasi, dan tingkat keyakinan.",
              "Pemisahan peran Owner (kelola penuh) dan Viewer (keluarga, hanya baca).",
              "Sesi tersimpan di server; tidak ada login pihak ketiga.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 flex items-center justify-between border-t border-slate-800 pt-6 text-xs text-slate-400">
          <span>Zona Waktu: Asia/Jakarta (WIB)</span>
          <span>Target: 2027 – 2028</span>
        </div>
      </div>

      <div className="flex items-center justify-center bg-slate-50 p-6 sm:p-12 lg:col-span-7">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Masuk ke Workspace</h2>
            <p className="mt-1 text-xs text-slate-500">
              Masuk sebagai Owner atau Viewer dengan email dan kata sandi akun.
            </p>
          </div>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
