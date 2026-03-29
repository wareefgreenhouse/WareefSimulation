import { StatusBadge } from "@/components/ui/StatusBadge";
import type { VentilationMode } from "@/types/zone";

type VentilationStatusProps = {
  value: VentilationMode;
};

export function VentilationStatus({ value }: VentilationStatusProps) {
  const tone = value === "BOOST" ? "warning" : value === "OPEN" ? "good" : "neutral";
  return <StatusBadge tone={tone}>Vent {value}</StatusBadge>;
}
