"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_CATEGORY_LABELS,
} from "@/lib/document-meta";

export function DocumentForm({
  applications,
}: {
  applications: Array<{ id: string; label: string }>;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<(typeof DOCUMENT_CATEGORIES)[number]>("SOP");
  const [targetDate, setTargetDate] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [applicationId, setApplicationId] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch("/api/internal/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        category,
        targetDate: targetDate || null,
        fileUrl: fileUrl || null,
        applicationId: applicationId || null,
      }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(payload?.error ?? "Gagal membuat dokumen");
      return;
    }
    setName("");
    setTargetDate("");
    setFileUrl("");
    setApplicationId("");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">Tambah dokumen</h2>
      <label className="block text-sm">
        Nama
        <Input
          className="mt-1"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />
      </label>
      <div className="grid gap-3 md:grid-cols-2">
        <label className="block text-sm">
          Kategori
          <select
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as (typeof DOCUMENT_CATEGORIES)[number])
            }
          >
            {DOCUMENT_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {DOCUMENT_CATEGORY_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Target
          <Input
            className="mt-1"
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
          />
        </label>
        <label className="block text-sm">
          Tautan berkas
          <Input
            className="mt-1"
            type="url"
            value={fileUrl}
            onChange={(event) => setFileUrl(event.target.value)}
            placeholder="https://"
          />
        </label>
        <label className="block text-sm">
          Aplikasi
          <select
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={applicationId}
            onChange={(event) => setApplicationId(event.target.value)}
          >
            <option value="">Tidak ditautkan</option>
            {applications.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <Button type="submit">Simpan dokumen</Button>
    </form>
  );
}
