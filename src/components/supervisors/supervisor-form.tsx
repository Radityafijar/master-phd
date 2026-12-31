"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SupervisorForm({
  universities,
  supervisor,
}: {
  universities: Array<{ id: string; name: string }>;
  supervisor?: {
    id: string;
    name: string;
    universityId: string | null;
    department: string | null;
    researchAreas: string | null;
    email: string | null;
    profileUrl: string | null;
    fitNote: string | null;
  };
}) {
  const router = useRouter();
  const [name, setName] = useState(supervisor?.name ?? "");
  const [universityId, setUniversityId] = useState(supervisor?.universityId ?? "");
  const [department, setDepartment] = useState(supervisor?.department ?? "");
  const [researchAreas, setResearchAreas] = useState(supervisor?.researchAreas ?? "");
  const [email, setEmail] = useState(supervisor?.email ?? "");
  const [profileUrl, setProfileUrl] = useState(supervisor?.profileUrl ?? "");
  const [fitNote, setFitNote] = useState(supervisor?.fitNote ?? "");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const payload = {
      name,
      universityId: universityId || null,
      department: department || null,
      researchAreas: researchAreas || null,
      email: email || null,
      profileUrl: profileUrl || null,
      fitNote: fitNote || null,
    };
    const response = await fetch(
      supervisor ? `/api/internal/supervisors/${supervisor.id}` : "/api/internal/supervisors",
      {
        method: supervisor ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Gagal menyimpan supervisor");
      return;
    }
    if (!supervisor) {
      setName("");
      setDepartment("");
      setResearchAreas("");
      setEmail("");
      setProfileUrl("");
      setFitNote("");
    }
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
      data-testid="supervisor-form"
    >
      <h2 className="font-semibold">{supervisor ? "Ubah supervisor" : "Tambah supervisor"}</h2>
      <label className="block text-sm">
        Nama
        <Input className="mt-1" value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label className="block text-sm">
        Universitas
        <select
          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm"
          value={universityId}
          onChange={(event) => setUniversityId(event.target.value)}
        >
          <option value="">Pilih universitas</option>
          {universities.map((university) => (
            <option key={university.id} value={university.id}>
              {university.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Departemen
        <Input className="mt-1" value={department} onChange={(event) => setDepartment(event.target.value)} />
      </label>
      <label className="block text-sm">
        Bidang riset
        <Input
          className="mt-1"
          value={researchAreas}
          onChange={(event) => setResearchAreas(event.target.value)}
        />
      </label>
      <label className="block text-sm">
        Email
        <Input className="mt-1" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <label className="block text-sm">
        Profile URL
        <Input className="mt-1" value={profileUrl} onChange={(event) => setProfileUrl(event.target.value)} />
      </label>
      <label className="block text-sm">
        Research Fit
        <textarea
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          value={fitNote}
          onChange={(event) => setFitNote(event.target.value)}
        />
      </label>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <Button type="submit">{supervisor ? "Simpan supervisor" : "Tambah supervisor"}</Button>
    </form>
  );
}
