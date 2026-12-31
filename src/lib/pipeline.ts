import type { ApplicationStage } from "@prisma/client";
import { STAGE_LABELS } from "@/lib/application-stages";

export const PIPELINE_COLUMNS: Array<{
  id: string;
  label: string;
  stages: ApplicationStage[];
}> = [
  { id: "RESEARCHING", label: STAGE_LABELS.RESEARCHING, stages: ["RESEARCHING"] },
  { id: "SHORTLISTED", label: STAGE_LABELS.SHORTLISTED, stages: ["SHORTLISTED"] },
  { id: "PREPARING", label: STAGE_LABELS.PREPARING, stages: ["PREPARING"] },
  { id: "READY_TO_SUBMIT", label: "Siap", stages: ["READY_TO_SUBMIT"] },
  { id: "SUBMITTED", label: STAGE_LABELS.SUBMITTED, stages: ["SUBMITTED"] },
  { id: "INTERVIEW", label: STAGE_LABELS.INTERVIEW, stages: ["INTERVIEW"] },
  {
    id: "OUTCOME",
    label: "Hasil",
    stages: ["OFFER", "WAITLISTED", "REJECTED", "ACCEPTED", "DECLINED", "WITHDRAWN"],
  },
];

export const OUTCOME_STAGES: ApplicationStage[] = [
  "OFFER",
  "WAITLISTED",
  "REJECTED",
  "ACCEPTED",
  "DECLINED",
  "WITHDRAWN",
];

export function pipelineColumnId(stage: ApplicationStage): string {
  return OUTCOME_STAGES.includes(stage) ? "OUTCOME" : stage;
}

export function stageTone(
  stage: ApplicationStage,
): "green" | "red" | "yellow" | "gray" | "indigo" {
  if (stage === "OFFER" || stage === "ACCEPTED") return "green";
  if (stage === "REJECTED") return "red";
  if (stage === "WAITLISTED") return "yellow";
  if (stage === "WITHDRAWN") return "gray";
  return "indigo";
}
