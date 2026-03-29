"use client";

import { useDashboardStore } from "@/hooks/useDashboardStore";
import type { Zone } from "@/types/zone";
import { ZoneCard } from "@/features/zones/ZoneCard";

type ZoneGridProps = {
  zones: Zone[];
  compact?: boolean;
};

export function ZoneGrid({ zones, compact = false }: ZoneGridProps) {
  const selectedZoneId = useDashboardStore((state) => state.selectedZoneId);
  const openZone = useDashboardStore((state) => state.openZone);

  return (
    <section className={compact ? "grid grid-cols-2 gap-3" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"}>
      {zones.map((zone) => (
        <ZoneCard
          key={zone.id}
          zone={zone}
          onSelect={openZone}
          isActive={selectedZoneId === zone.id}
        />
      ))}
    </section>
  );
}
