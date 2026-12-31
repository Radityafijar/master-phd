"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ApplicationEditForm({
  applicationId,
  intake,
  fundingPlan,
}: {
  applicationId: string;
  intake: string | null;
  fundingPlan: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [nextIntake, setNextIntake] = useState(intake ?? "");
  const [nextFunding, setNextFunding] = useState(fundingPlan ?? "");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch(`/api/internal/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        intake: nextIntake || null,
        fundingPlan: nextFunding || null,
      }),
    });
    if (!response.ok) {
      setError("Gagal menyimpan aplikasi");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Edit
      </Button>
      {open ? (
        <div className="fixed inset-0 z-40 flex items-start justify-center bg-slate-900/40 p-4">
          <form
            onSubmit={onSubmit}
            className="mt-16 w-full max-w-md space-y-3 rounded-xl bg-white p-4 shadow-lg"
            role="dialog"
            aria-label="Edit aplikasi"
          >
            <h2 className="font-semibold">Edit aplikasi</h2>
            <label className="block text-sm">
              Intake
              <Input
                className="mt-1"
                value={nextIntake}
                onChange={(event) => setNextIntake(event.target.value)}
              />
            </label>
            <label className="block text-sm">
              Rencana pendanaan
              <Input
                className="mt-1"
                value={nextFunding}
                onChange={(event) => setNextFunding(event.target.value)}
              />
            </label>
            {error ? <p className="text-sm text-rose-600">{error}</p> : null}
            <div className="flex gap-2">
              <Button type="submit">Simpan</Button>
              <Button variant="secondary" type="button" onClick={() => setOpen(false)}>
                Batal
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
