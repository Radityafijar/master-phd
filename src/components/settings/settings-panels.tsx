"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UserRow = { id: string; email: string; name: string; role: string };
type WorkerRow = {
  id: string;
  name: string;
  keyId: string;
  active: boolean;
  createdAt: string;
};

export function SettingsPanels({
  profile,
  users,
  workers,
  isOwner,
}: {
  profile: { name: string; email: string; role: string };
  users: UserRow[];
  workers: WorkerRow[];
  isOwner: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [message, setMessage] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [viewerEmail, setViewerEmail] = useState("");
  const [viewerName, setViewerName] = useState("");
  const [viewerPassword, setViewerPassword] = useState("");
  const [workerName, setWorkerName] = useState("");
  const [callbackUrl, setCallbackUrl] = useState("");
  const [secretReveal, setSecretReveal] = useState<{ keyId: string; hmacSecret: string } | null>(
    null,
  );

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/internal/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setMessage(response.ok ? "Profil disimpan." : "Gagal menyimpan profil.");
    router.refresh();
  }

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    setPasswordMessage(null);
    if (newPassword.length < 12) {
      setPasswordMessage("Kata sandi baru minimal 12 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    const response = await fetch("/api/internal/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    });
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    if (!response.ok) {
      setPasswordMessage(payload?.error ?? "Gagal mengubah kata sandi.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMessage("Kata sandi berhasil diubah. Sesi lain telah dikeluarkan.");
  }

  async function addViewer(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/internal/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: viewerEmail,
        name: viewerName,
        password: viewerPassword,
      }),
    });
    setMessage(response.ok ? "Viewer dibuat." : "Gagal membuat Viewer.");
    router.refresh();
  }

  async function createWorker(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/internal/worker-clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: workerName, callbackUrl }),
    });
    const payload = (await response.json()) as { keyId?: string; hmacSecret?: string };
    if (payload.keyId && payload.hmacSecret) {
      setSecretReveal({ keyId: payload.keyId, hmacSecret: payload.hmacSecret });
    }
    router.refresh();
  }

  async function patchWorker(id: string, body: Record<string, unknown>) {
    const response = await fetch(`/api/internal/worker-clients/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await response.json()) as { keyId?: string; hmacSecret?: string };
    if (payload.keyId && payload.hmacSecret) {
      setSecretReveal({ keyId: payload.keyId, hmacSecret: payload.hmacSecret });
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Profile</h2>
        <form onSubmit={saveProfile} className="mt-3 space-y-3">
          <p className="text-sm text-slate-600">{profile.email}</p>
          <Input value={name} onChange={(event) => setName(event.target.value)} />
          <Button type="submit">Simpan profil</Button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Ubah kata sandi</h2>
        <form onSubmit={changePassword} className="mt-3 space-y-3">
          <label className="block text-sm">
            Kata sandi saat ini
            <Input
              className="mt-1"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
            />
          </label>
          <label className="block text-sm">
            Kata sandi baru
            <Input
              className="mt-1"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              minLength={12}
            />
          </label>
          <label className="block text-sm">
            Konfirmasi kata sandi baru
            <Input
              className="mt-1"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              minLength={12}
            />
          </label>
          <p className="text-xs text-slate-500">Minimal 12 karakter. Sesi lain akan dikeluarkan setelah berhasil.</p>
          {passwordMessage ? <p className="text-sm text-slate-700">{passwordMessage}</p> : null}
          <Button type="submit">Simpan kata sandi</Button>
        </form>
      </section>

      {isOwner ? (
      <>
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Users</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {users.map((user) => (
            <li key={user.id}>
              {user.name} · {user.email} · {user.role}
            </li>
          ))}
        </ul>
        <form onSubmit={addViewer} className="mt-4 grid gap-2 md:grid-cols-3">
          <Input placeholder="Email Viewer" value={viewerEmail} onChange={(e) => setViewerEmail(e.target.value)} />
          <Input placeholder="Nama" value={viewerName} onChange={(e) => setViewerName(e.target.value)} />
          <Input
            placeholder="Kata sandi"
            type="password"
            value={viewerPassword}
            onChange={(e) => setViewerPassword(e.target.value)}
          />
          <Button type="submit">Add Viewer</Button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Workers</h2>
        <div className="mt-3 space-y-3">
          {workers.map((worker) => (
            <div key={worker.id} className="rounded-lg border border-slate-100 p-3 text-sm">
              <p className="font-medium">{worker.name}</p>
              <p>
                {worker.keyId} · {worker.active ? "Aktif" : "Inactive"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    if (window.confirm("Rotate secret? Old secret will stop working.")) {
                      void patchWorker(worker.id, { rotateSecret: true });
                    }
                  }}
                >
                  Rotate Secret
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => patchWorker(worker.id, { active: !worker.active })}
                >
                  {worker.active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={createWorker} className="mt-4 grid gap-2 md:grid-cols-2">
          <Input placeholder="Nama worker" value={workerName} onChange={(e) => setWorkerName(e.target.value)} />
          <Input
            placeholder="Callback URL (opsional)"
            value={callbackUrl}
            onChange={(e) => setCallbackUrl(e.target.value)}
          />
          <Button type="submit">Create New</Button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Export</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <a className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white" href="/api/internal/export?format=json">
            Export All Data (JSON)
          </a>
          <a className="rounded-lg border px-3 py-2 text-xs font-semibold" href="/api/internal/export?format=csv&entity=programs">
            Export Programs (CSV)
          </a>
          <a className="rounded-lg border px-3 py-2 text-xs font-semibold" href="/api/internal/export?format=csv&entity=scholarships">
            Export Scholarships (CSV)
          </a>
        </div>
      </section>
      </>
      ) : null}

      {secretReveal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5">
            <h2 className="font-semibold">Simpan secret sekarang</h2>
            <p className="mt-2 text-sm text-rose-700">
              Save this secret now. It will not be shown again.
            </p>
            <p className="mt-3 text-xs">Key ID</p>
            <code className="block break-all rounded bg-slate-50 p-2 text-xs">{secretReveal.keyId}</code>
            <p className="mt-3 text-xs">HMAC secret</p>
            <code className="block break-all rounded bg-slate-50 p-2 text-xs">{secretReveal.hmacSecret}</code>
            <Button className="mt-4" onClick={() => setSecretReveal(null)}>
              Sudah disalin
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
