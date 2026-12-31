'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Cloud, GraduationCap, Lock, Shield, UserCheck } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { ThemedInput, ThemedRadioGroup } from '@/components/ui/FormControls';
import type { UserRole } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const { setRole, authUser, signInGoogle, signOutAll, pushToast } = useApp();
  const [selectedRole, setSelectedRole] = useState<UserRole>('OWNER');
  const [email, setEmail] = useState('datamasteryid@gmail.com');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loadingGoogle, setLoadingGoogle] = useState(false);

  const handleLocalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Masukkan kata sandi minimal 4 karakter untuk melanjutkan sesi pratinjau.');
      return;
    }
    setRole(selectedRole);
    pushToast(
      selectedRole === 'OWNER'
        ? 'Masuk sebagai Owner (Raditya Fijar Pradana).'
        : 'Masuk sebagai Viewer (Akses Keluarga — Hanya Baca).',
    );
    router.push('/');
  };

  const handleGoogleSignIn = async () => {
    setLoadingGoogle(true);
    try {
      await signInGoogle();
      setRole(selectedRole);
      router.push('/');
    } finally {
      setLoadingGoogle(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Narrative Column */}
      <div className="lg:col-span-5 bg-slate-900 text-white p-8 sm:p-12 flex flex-col justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">Grad School PM — Raditya</span>
          </Link>

          <div className="mt-12 space-y-4">
            <h1 className="text-3xl font-bold tracking-tight leading-tight text-balance">
              Pusat Riset, Persiapan, &amp; Manajemen Aplikasi S2/S3 Berbeasiswa Penuh
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Dirancang khusus untuk jendela keberangkatan pertengahan 2027 hingga Fall 2028 dengan
              prioritas utama KAUST, Timur Tengah, Australia, dan Eropa — lengkap dengan pelacakan
              keluarga, IELTS per band, dan Review Queue Worker AI.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            {[
              '100% deadline aktif tertaut sumber resmi, tanggal verifikasi, dan tingkat keyakinan.',
              'Pemisahan peran Owner (kelola penuh) & Viewer (keluarga, hanya baca).',
              'Worker AI Ingest dilindungi tanda tangan HMAC-SHA256 dan Review Queue.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <span>Zona Waktu: Asia/Jakarta (WIB)</span>
          <span>Target: 2027 – 2028</span>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 bg-slate-50">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Masuk ke Workspace</h2>
            <p className="text-xs text-slate-500 mt-1">
              Pilih peran akses dan masuk dengan akun Google (cloud store Cloud) atau sesi lokal.
            </p>
          </div>

          {authUser && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Terhubung ke Google Auth</span>
                </div>
                <div className="text-xs text-emerald-700 truncate mt-0.5">{authUser.email}</div>
              </div>
              <button
                type="button"
                onClick={signOutAll}
                className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 shrink-0"
              >
                Keluar
              </button>
            </div>
          )}

          <ThemedRadioGroup
            label="Pilih Peran Akses"
            name="login-role"
            value={selectedRole}
            onChange={(val) => {
              const next = val as UserRole;
              setSelectedRole(next);
              setEmail(next === 'OWNER' ? 'datamasteryid@gmail.com' : 'keluarga.raditya@gmail.com');
            }}
            options={[
              {
                value: 'OWNER',
                label: 'Owner (Raditya)',
                description: 'Kelola penuh semua data & review',
              },
              {
                value: 'VIEWER',
                label: 'Viewer (Keluarga)',
                description: 'Hanya baca ringkasan, kalender & keluarga',
              },
            ]}
          />

          <button
            type="button"
            disabled={loadingGoogle}
            onClick={handleGoogleSignIn}
            className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 hover:border-indigo-300 transition-colors disabled:opacity-60"
          >
            <Shield className="w-4 h-4 text-indigo-600" />
            <span>{loadingGoogle ? 'Menghubungkan Google...' : 'Masuk dengan Google (akun lokal)'}</span>
          </button>

          <div className="relative flex items-center">
            <div className="flex-1 border-t border-slate-200" />
            <span className="px-3 text-xs text-slate-400">atau masuk mode sesi pratinjau</span>
            <div className="flex-1 border-t border-slate-200" />
          </div>

          <form onSubmit={handleLocalLogin} className="space-y-4">
            <ThemedInput
              label="Email Akun"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
            />
            <ThemedInput
              label="Kata Sandi"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              hint="Untuk pratinjau cepat, masukkan minimal 4 karakter."
            />

            {error && (
              <p className="text-xs font-medium text-rose-600" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-10 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              <span>Masuk sebagai {selectedRole === 'OWNER' ? 'Owner' : 'Viewer'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
            <button
              type="button"
              onClick={() => {
                setRole('OWNER');
                router.push('/');
              }}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Lanjut langsung sebagai Owner</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('VIEWER');
                router.push('/');
              }}
              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Coba Viewer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
