"use client";

import Link from "next/link";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { ApplicationStage } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { STAGE_LABELS } from "@/lib/application-stages";
import { stageTone } from "@/lib/pipeline";
import { cn } from "@/lib/utils";

export type PipelineApplication = {
  id: string;
  stage: ApplicationStage;
  intake: string | null;
  fundingPlan: string | null;
  programName: string;
  universityName: string;
};

export function ApplicationCard({
  application,
  canDrag,
}: {
  application: PipelineApplication;
  canDrag: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: application.id,
    disabled: !canDrag,
  });
  const tone = stageTone(application.stage);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      data-testid="application-card"
      data-application-id={application.id}
      data-stage={application.stage}
      className={cn(
        "rounded-lg border border-slate-100 bg-slate-50 p-2 text-sm",
        application.stage === "ACCEPTED" && "border-emerald-700",
        isDragging && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        {canDrag ? (
          <button
            type="button"
            className="mt-0.5 cursor-grab touch-none text-slate-400"
            data-testid="drag-handle"
            aria-label={`Geser ${application.programName}`}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        ) : null}
        <div className="min-w-0 flex-1">
          <Link
            href={`/applications/${application.id}`}
            className="font-medium text-indigo-700 hover:underline"
            draggable={false}
          >
            {application.programName}
          </Link>
          <p className="text-xs text-slate-500">
            {application.universityName} · {application.intake ?? "—"} ·{" "}
            {application.fundingPlan ?? "—"}
          </p>
          <div className="mt-2">
            <Badge
              tone={tone}
              className={
                application.stage === "ACCEPTED"
                  ? "border-emerald-700 bg-emerald-100 text-emerald-900"
                  : undefined
              }
            >
              {STAGE_LABELS[application.stage]}
            </Badge>
          </div>
        </div>
      </div>
    </li>
  );
}
