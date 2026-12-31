"use client";

import { useState } from "react";
import type { FamilyMatrixRow } from "@/lib/family-matrix";

function Cell({ value, details }: { value: string; details: string }) {
  const [open, setOpen] = useState(false);
  return (
    <td className="relative p-3 align-top">
      <button
        type="button"
        className="text-left text-sm text-slate-700 hover:underline"
        title={details}
        onClick={() => setOpen((current) => !current)}
      >
        {value}
      </button>
      {open && details ? (
        <p className="mt-1 rounded-md border border-slate-200 bg-slate-50 p-2 text-xs text-slate-600">
          {details}
        </p>
      ) : null}
    </td>
  );
}

export function MatrixRow({ row }: { row: FamilyMatrixRow }) {
  return (
    <tr className="border-b border-slate-100" data-testid="family-row" data-country={row.country}>
      <td className="p-3 font-medium">{row.country}</td>
      <Cell value={row.dependentVisa} details={row.details} />
      <Cell value={row.housing} details={row.details} />
      <Cell value={row.maternity} details={row.details} />
      <Cell value={row.remoteWork} details={row.details} />
    </tr>
  );
}
