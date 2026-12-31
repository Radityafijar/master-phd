import { Badge } from "@/components/ui/badge";
import { fundingBadgeTone, fundingPriorityLabel } from "@/lib/funding";

export function FundingPriorityBadge({
  priority,
}: {
  priority: number | null | undefined;
}) {
  return (
    <Badge tone={fundingBadgeTone(priority)} data-priority={priority ?? ""}>
      {fundingPriorityLabel(priority)}
    </Badge>
  );
}
