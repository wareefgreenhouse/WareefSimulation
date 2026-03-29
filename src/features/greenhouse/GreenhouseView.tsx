"use client";

import Image from "next/image";
import { ImageIcon, MousePointerClick } from "lucide-react";
import { useDashboardStore } from "@/hooks/useDashboardStore";
import { ZoneMarker } from "@/features/greenhouse/ZoneMarker";
import type { Zone } from "@/types/zone";

type GreenhouseViewProps = {
  zones: Zone[];
};

export function GreenhouseView({ zones }: GreenhouseViewProps) {
  const selectedZoneId = useDashboardStore((state) => state.selectedZoneId);
  const openZone = useDashboardStore((state) => state.openZone);

  return (
    <section className="rounded-2xl border border-zinc-200 bg-taupe-300 p-4 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
            🌱
          </span>
          <h2 className="text-base font-semibold text-zinc-900">Greenhouse Map</h2>
        </div>

        <p className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
          <MousePointerClick size={14} />
          Click marker to inspect zone
        </p>
      </div>

      <div className="relative h-[300px] overflow-hidden rounded-xl border border-zinc-200 bg-taupe-300 sm:h-[340px] lg:h-[380px]">
        <div className="absolute inset-3 rounded-lg bg-zinc-100">
          <Image
            src="/greenhouseoverview.jpg"
            alt="Greenhouse overview"
            fill
            className="object-cover"
            sizes="(min-width: 1280px) 66vw, 100vw"
            priority
          />
        </div>

        <div className="absolute inset-3">
          {zones.map((zone) => (
            <ZoneMarker
              key={zone.id}
              zone={zone}
              isActive={selectedZoneId === zone.id}
              onSelect={openZone}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
