"use client";

import { useEffect, useState } from "react";
import { SummaryStats } from "@/components/SummaryStats";
import { GreenhouseView } from "@/features/greenhouse/GreenhouseView";
import { ZoneDetailsPanel } from "@/features/zones/ZoneDetailsPanel";
import { ZoneGrid } from "@/features/zones/ZoneGrid";
import { getAllZonesSimulationSnapshot } from "@/services/aiService";
import type { Zone } from "@/types/zone";

type DashboardLiveClientProps = {
  initialZones: Zone[];
};

const POLL_INTERVAL_MS = 10000;

export function DashboardLiveClient({ initialZones }: DashboardLiveClientProps) {
  const [zones, setZones] = useState<Zone[]>(initialZones);

  useEffect(() => {
    let active = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    async function refreshAllZones() {
      const snapshot = await getAllZonesSimulationSnapshot();

      if (!active || !snapshot) {
        return;
      }

      const byZoneId = new Map(snapshot.zones.map((zone) => [zone.zoneId, zone]));

      setZones((prev) =>
        prev.map((zone) => {
          const live = byZoneId.get(zone.id);

          if (!live) {
            return zone;
          }

          return {
            ...zone,
            sensors: {
              temperatureC: live.sensors.temperatureC,
              humidityPct: live.sensors.humidityPct,
              soilMoisturePct: live.sensors.soilMoisturePct,
            },
            ai: {
              irrigation: live.ai.irrigation,
              diseaseDetected: live.ai.diseaseDetected,
              growthStage: live.ai.growthStage,
              ventilation: live.ai.ventilation,
            },
          };
        }),
      );
    }

    refreshAllZones();
    intervalId = setInterval(refreshAllZones, POLL_INTERVAL_MS);

    return () => {
      active = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  return (
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(360px,1fr)]">
      <div className="space-y-5">
        <GreenhouseView zones={zones} />
        <SummaryStats zones={zones} />
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-taupe-300 p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-5">
        <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-zinc-500">Zone List</p>
          <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600">{zones.length} zones</span>
        </div>

        <div className="max-h-[720px] overflow-auto pr-1">
          <ZoneGrid zones={zones} compact />
        </div>
      </div>

      <ZoneDetailsPanel zones={zones} />
    </section>
  );
}
