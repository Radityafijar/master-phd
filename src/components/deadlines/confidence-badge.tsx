import type { Confidence } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { confidenceLabel, confidenceTone } from "@/lib/confidence";

export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const estimated = confidence === "ESTIMATED_PREVIOUS_CYCLE";

  return (
    <span className="inline-flex items-center gap-1">
      <Badge tone={confidenceTone(confidence)} data-confidence={confidence}>
        {confidenceLabel(confidence)}
      </Badge>
      {estimated ? (
        <span
          title="Tanggal ini berdasarkan siklus sebelumnya. Silakan verifikasi dengan sumber resmi."
          aria-label="Tanggal ini berdasarkan siklus sebelumnya. Silakan verifikasi dengan sumber resmi."
        >
          ⚠
        </span>
      ) : null}
    </span>
  );
}
