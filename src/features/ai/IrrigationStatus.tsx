import { StatusBadge } from "@/components/ui/StatusBadge";
import type { IrrigationMode } from "@/types/zone";

type IrrigationStatusProps = {
  value: IrrigationMode;
};

export function IrrigationStatus({ value }: IrrigationStatusProps) {
  return <StatusBadge tone={value === "ON" ? "good" : "neutral"}>Irrigation {value}</StatusBadge>;
}
