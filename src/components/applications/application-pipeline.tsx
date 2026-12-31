"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { preferCardThenColumn } from "@/lib/dnd";
import type { ApplicationStage } from "@prisma/client";
import { ApplicationCard, type PipelineApplication } from "@/components/applications/application-card";
import { OutcomeColumn } from "@/components/applications/outcome-column";
import { ApplicationForm, type ProgramOption } from "@/components/applications/application-form";
import { Button } from "@/components/ui/button";
import { allowedNextStages, STAGE_LABELS } from "@/lib/application-stages";
import { OUTCOME_STAGES, PIPELINE_COLUMNS, pipelineColumnId } from "@/lib/pipeline";
import { cn } from "@/lib/utils";

function StageColumn({
  id,
  label,
  applications,
  canDrag,
}: {
  id: string;
  label: string;
  applications: PipelineApplication[];
  canDrag: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      data-testid={`pipeline-column-${id}`}
      className={cn(
        "min-w-[200px] rounded-xl border border-slate-200 bg-white p-3",
        isOver && "border-indigo-300 bg-indigo-50/40",
      )}
    >
      <h2 className="text-xs font-semibold text-slate-700">
        {label} · {applications.length}
      </h2>
      <ul className="mt-3 min-h-16 space-y-2">
        {applications.map((application) => (
          <ApplicationCard
            key={application.id}
            application={application}
            canDrag={canDrag}
          />
        ))}
      </ul>
    </div>
  );
}

export function ApplicationPipeline({
  initialApplications,
  programs,
  canMutate,
  defaultProgramId,
}: {
  initialApplications: PipelineApplication[];
  programs: ProgramOption[];
  canMutate: boolean;
  defaultProgramId?: string;
}) {
  const router = useRouter();
  const [applications, setApplications] = useState(initialApplications);
  const [creating, setCreating] = useState(Boolean(defaultProgramId) && canMutate);
  const [error, setError] = useState<string | null>(null);
  const [outcomePick, setOutcomePick] = useState<{
    applicationId: string;
    stages: ApplicationStage[];
  } | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  );

  const columns = useMemo(
    () =>
      PIPELINE_COLUMNS.map((column) => ({
        ...column,
        applications: applications.filter((item) => column.stages.includes(item.stage)),
      })),
    [applications],
  );

  async function changeStage(applicationId: string, stage: ApplicationStage) {
    const previous = applications;
    setApplications((current) =>
      current.map((item) => (item.id === applicationId ? { ...item, stage } : item)),
    );
    const response = await fetch(`/api/internal/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      setApplications(previous);
      setError(payload?.error ?? "Gagal mengubah tahap. Kartu dikembalikan.");
      return;
    }
    setError(null);
    router.refresh();
  }

  function onDragEnd(event: DragEndEvent) {
    if (!canMutate) return;
    const applicationId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : null;
    if (!overId) return;
    const application = applications.find((item) => item.id === applicationId);
    if (!application) return;

    const overApplication = applications.find((item) => item.id === overId);
    const targetColumn = overApplication
      ? pipelineColumnId(overApplication.stage)
      : overId;
    if (pipelineColumnId(application.stage) === targetColumn) return;

    if (targetColumn === "OUTCOME") {
      const options = allowedNextStages(application.stage).filter((stage) =>
        OUTCOME_STAGES.includes(stage),
      );
      if (options.length === 1) {
        void changeStage(applicationId, options[0]);
        return;
      }
      if (options.length > 1) {
        setOutcomePick({ applicationId, stages: options });
        return;
      }
      setError("Tahap ini tidak bisa dipindah ke Hasil.");
      return;
    }

    const nextStage = targetColumn as ApplicationStage;
    if (!allowedNextStages(application.stage).includes(nextStage)) {
      setError("Perpindahan tahap tidak diizinkan.");
      return;
    }
    void changeStage(applicationId, nextStage);
  }

  return (
    <div className="space-y-4">
      {canMutate ? (
        <div className="flex justify-end">
          <Button onClick={() => setCreating(true)}>+ Aplikasi</Button>
        </div>
      ) : null}
      {error ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </p>
      ) : null}
      <DndContext
        sensors={sensors}
        collisionDetection={preferCardThenColumn(PIPELINE_COLUMNS.map((column) => column.id))}
        onDragEnd={onDragEnd}
      >
        <div className="grid gap-3 overflow-x-auto md:grid-cols-3 xl:grid-cols-7">
          {columns.map((column) =>
            column.id === "OUTCOME" ? (
              <OutcomeColumn
                key={column.id}
                applications={column.applications}
                canDrag={canMutate}
              />
            ) : (
              <StageColumn
                key={column.id}
                id={column.id}
                label={column.label}
                applications={column.applications}
                canDrag={canMutate}
              />
            ),
          )}
        </div>
      </DndContext>
      {creating ? (
        <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4">
          <div className="mt-10 w-full max-w-xl rounded-xl bg-white p-4 shadow-lg">
            <ApplicationForm programs={programs} defaultProgramId={defaultProgramId} />
            <Button className="mt-3" variant="secondary" onClick={() => setCreating(false)}>
              Batal
            </Button>
          </div>
        </div>
      ) : null}
      {outcomePick ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-4 shadow-lg">
            <h2 className="font-semibold">Pilih hasil</h2>
            <div className="mt-3 grid gap-2">
              {outcomePick.stages.map((stage) => (
                <Button
                  key={stage}
                  variant="secondary"
                  onClick={() => {
                    const applicationId = outcomePick.applicationId;
                    setOutcomePick(null);
                    void changeStage(applicationId, stage);
                  }}
                >
                  {STAGE_LABELS[stage]}
                </Button>
              ))}
            </div>
            <Button className="mt-3" variant="ghost" onClick={() => setOutcomePick(null)}>
              Batal
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
