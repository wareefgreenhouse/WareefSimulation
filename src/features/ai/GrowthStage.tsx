import { StatusBadge } from "@/components/ui/StatusBadge";
import type { GrowthStage as GrowthStageValue } from "@/types/zone";

type GrowthStageProps = {
  value: GrowthStageValue;
};

export function GrowthStage({ value }: GrowthStageProps) {
  return <StatusBadge tone="info">Growth {value}</StatusBadge>;
}
