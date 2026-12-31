"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import type { OutreachStatus } from "@prisma/client";
import { OutreachStatusBadge } from "@/components/supervisors/outreach-status-badge";
import { OUTREACH_STATUSES, canTransition } from "@/lib/outreach-workflow";

export type PipelineSupervisor = {
  id: string;
  name: string;
  outreachStatus: OutreachStatus;
  universityName: string | null;
};

export function SupervisorPipeline({
  initialSupervisors,
}: {
  initialSupervisors: PipelineSupervisor[];
}) {
  const router = useRouter();
  const [supervisors, setSupervisors] = useState(initialSupervisors);
  const [error, setError] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const columns = useMemo(
    () =>
      OUTREACH_STATUSES.map((status) => ({
        status,
        items: supervisors.filter((item) => item.outreachStatus === status),
      })),
    [supervisors],
  );

  async function onDragEnd(event: DragEndEvent) {
    const supervisorId = String(event.active.id);
    const overId = event.over?.id ? String(event.over.id) : null;
    if (!overId) return;
    const nextStatus = (
      OUTREACH_STATUSES.includes(overId as OutreachStatus)
        ? overId
        : supervisors.find((item) => item.id === overId)?.outreachStatus
    ) as OutreachStatus | undefined;
    const current = supervisors.find((item) => item.id === supervisorId);
    if (!current || !nextStatus || current.outreachStatus === nextStatus) {
      return;
    }
    if (!canTransition(current.outreachStatus, nextStatus)) {
      setError("Transisi status tidak valid");
      return;
    }
    const previous = supervisors;
    setSupervisors((items) =>
      items.map((item) =>
        item.id === supervisorId ? { ...item, outreachStatus: nextStatus } : item,
      ),
    );
    const response = await fetch(`/api/internal/supervisors/${supervisorId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ outreachStatus: nextStatus }),
    });
    if (!response.ok) {
      setSupervisors(previous);
      setError("Gagal mengubah status");
      return;
    }
    setError(null);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-6" data-testid="supervisor-pipeline">
          {columns.map((column) => (
            <PipelineColumn key={column.status} status={column.status} items={column.items} />
          ))}
        </div>
      </DndContext>
    </div>
  );
}

function PipelineColumn({
  status,
  items,
}: {
  status: OutreachStatus;
  items: PipelineSupervisor[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      data-status={status}
      className={`min-h-40 rounded-xl border p-3 ${
        isOver ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-slate-50"
      }`}
    >
      <OutreachStatusBadge status={status} />
      <div className="mt-3 space-y-2">
        {items.map((item) => (
          <PipelineCard key={item.id} supervisor={item} />
        ))}
      </div>
    </div>
  );
}

function PipelineCard({ supervisor }: { supervisor: PipelineSupervisor }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: supervisor.id });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className="cursor-grab rounded-lg border border-slate-200 bg-white p-3 text-sm"
      style={
        transform
          ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
          : undefined
      }
      data-testid="pipeline-card"
    >
      <p className="font-medium">{supervisor.name}</p>
      <p className="text-xs text-slate-500">{supervisor.universityName ?? "—"}</p>
    </div>
  );
}
