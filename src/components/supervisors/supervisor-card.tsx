"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { OutreachStatus } from "@prisma/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OutreachStatusBadge } from "@/components/supervisors/outreach-status-badge";
import { NextAction } from "@/components/supervisors/next-action";
import {
  OUTREACH_ACTION_LABELS,
  VALID_TRANSITIONS,
  isFollowUpOverdue,
} from "@/lib/outreach-workflow";
import { formatDateWib } from "@/lib/dates";

export type SupervisorCardData = {
  id: string;
  name: string;
  department: string | null;
  researchAreas: string | null;
  profileUrl: string | null;
  fitNote: string | null;
  outreachStatus: OutreachStatus;
  lastContactAt: string | Date | null;
  nextAction: string | null;
  university: { id: string; name: string } | null;
};

export function SupervisorCard({ supervisor }: { supervisor: SupervisorCardData }) {
  const router = useRouter();
  const overdue = isFollowUpOverdue(supervisor.outreachStatus, supervisor.lastContactAt);

  async function transition(status: OutreachStatus) {
    await fetch(`/api/internal/supervisors/${supervisor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ outreachStatus: status }),
    });
    router.refresh();
  }

  return (
    <Card data-testid="supervisor-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Link
            href={`/supervisors/${supervisor.id}`}
            className="font-semibold text-slate-900 hover:text-indigo-700"
          >
            {supervisor.name}
          </Link>
          <p className="mt-1 text-sm text-slate-600">
            {supervisor.university?.name ?? "Universitas belum tertaut"}
            {supervisor.department ? ` · ${supervisor.department}` : ""}
          </p>
          {supervisor.researchAreas ? (
            <p className="text-sm text-slate-600">Research: {supervisor.researchAreas}</p>
          ) : null}
        </div>
        <OutreachStatusBadge status={supervisor.outreachStatus} />
      </div>
      {supervisor.profileUrl ? (
        <a
          href={supervisor.profileUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-sm text-indigo-700 hover:underline"
        >
          Profil
        </a>
      ) : null}
      {supervisor.lastContactAt ? (
        <p className="mt-2 text-xs text-slate-500">
          Kontak terakhir: {formatDateWib(supervisor.lastContactAt)}
        </p>
      ) : null}
      {overdue ? (
        <div className="mt-2">
          <Badge tone="orange">Follow-up overdue</Badge>
        </div>
      ) : null}
      {supervisor.nextAction ? (
        <p className="mt-2 text-sm text-slate-700">Next: {supervisor.nextAction}</p>
      ) : null}
      <NextAction
        supervisorId={supervisor.id}
        value={supervisor.nextAction}
        canMutate
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {VALID_TRANSITIONS[supervisor.outreachStatus].map((status) => (
          <Button key={status} variant="secondary" onClick={() => transition(status)}>
            {OUTREACH_ACTION_LABELS[status]}
          </Button>
        ))}
      </div>
    </Card>
  );
}
