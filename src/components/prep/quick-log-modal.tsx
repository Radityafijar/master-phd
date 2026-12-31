"use client";

import { Button } from "@/components/ui/button";
import { StudySessionForm } from "@/components/prep/study-session-form";

export function QuickLogModal({
  moduleId,
  moduleTitle,
  moduleType,
  onClose,
}: {
  moduleId: string;
  moduleTitle: string;
  moduleType: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
      <div
        className="w-full max-w-md rounded-xl bg-white p-5 shadow-lg"
        data-testid="quick-log-modal"
        role="dialog"
        aria-label="Quick Log"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Quick Log · {moduleTitle}</h2>
          <Button variant="ghost" onClick={onClose}>
            Tutup
          </Button>
        </div>
        <StudySessionForm
          prepModuleId={moduleId}
          moduleType={moduleType}
          compact
          onDone={onClose}
        />
      </div>
    </div>
  );
}
