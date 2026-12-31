"use client";

import { useState } from "react";
import { computeDiff } from "@/lib/diff";
import { formatDateTimeWib } from "@/lib/dates";

type AuditRow = {
  id: string;
  createdAt: string;
  actorType: string;
  actorId: string | null;
  action: string;
  entity: string | null;
  entityKey: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  sourceUrl: string | null;
};

export function AuditLogTable({ items }: { items: AuditRow[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
          <button
            type="button"
            className="w-full text-left"
            onClick={() => setOpenId(openId === item.id ? null : item.id)}
          >
            <p className="text-sm font-semibold">
              {item.action} · {item.entity ?? "—"} {item.entityKey ?? ""}
            </p>
            <p className="text-xs text-slate-500">
              {formatDateTimeWib(item.createdAt)} · {item.actorType} {item.actorId ?? ""}
            </p>
          </button>
          {openId === item.id ? (
            <div className="mt-3 space-y-2 text-xs">
              <p>Sumber: {item.sourceUrl ?? item.actorType}</p>
              <pre className="overflow-x-auto rounded bg-slate-50 p-2">
                {JSON.stringify({ before: item.before, after: item.after }, null, 2)}
              </pre>
              {item.before || item.after ? (
                <ul>
                  {computeDiff(item.before, item.after ?? {}).map((row) => (
                    <li key={row.field} className={row.changed ? "text-amber-800" : ""}>
                      {row.field}: {JSON.stringify(row.current)} → {JSON.stringify(row.proposed)}
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
