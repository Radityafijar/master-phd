"use client";

import { useDroppable } from "@dnd-kit/core";
import { ApplicationCard, type PipelineApplication } from "@/components/applications/application-card";
import { cn } from "@/lib/utils";

export function OutcomeColumn({
  applications,
  canDrag,
}: {
  applications: PipelineApplication[];
  canDrag: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "OUTCOME" });

  return (
    <div
      ref={setNodeRef}
      data-testid="pipeline-column-OUTCOME"
      className={cn(
        "min-w-[200px] rounded-xl border border-slate-200 bg-white p-3",
        isOver && "border-indigo-300 bg-indigo-50/40",
      )}
    >
      <h2 className="text-xs font-semibold text-slate-700">Hasil · {applications.length}</h2>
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
