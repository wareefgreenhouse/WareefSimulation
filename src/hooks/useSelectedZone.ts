"use client";

import { useMemo } from "react";
import type { Zone } from "@/types/zone";
import { useDashboardStore } from "@/hooks/useDashboardStore";

export function useSelectedZone(zones: Zone[]) {
  const selectedZoneId = useDashboardStore((state) => state.selectedZoneId);

  return useMemo(
    () => zones.find((zone) => zone.id === selectedZoneId) ?? null,
    [selectedZoneId, zones],
  );
}
