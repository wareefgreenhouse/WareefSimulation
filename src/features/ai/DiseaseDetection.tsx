import { StatusBadge } from "@/components/ui/StatusBadge";

type DiseaseDetectionProps = {
  detected: boolean;
  confidence?: number;
};

export function DiseaseDetection({ detected, confidence }: DiseaseDetectionProps) {
  const label = detected ? "Alert" : "Clear";
  const confidenceText =
    confidence === undefined ? null : <span className="ml-1 opacity-80">{Math.round(confidence * 100)}%</span>;

  return (
    <StatusBadge tone={detected ? "danger" : "good"}>
      Disease {label}
      {confidenceText}
    </StatusBadge>
  );
}
