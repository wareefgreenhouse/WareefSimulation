"use client";

import { ArrowUpRight, Sprout } from "lucide-react";
import { calculateZoneHealth } from "@/features/zones/healthScore";
import type { Zone } from "@/types/zone";

type ZoneCardProps = {
  zone: Zone;
  onSelect: (zoneId: string) => void;
  isActive: boolean;
};

export function ZoneCard({ zone, onSelect, isActive }: ZoneCardProps) {
  const health = calculateZoneHealth(zone);
  const hasAlert = zone.ai.diseaseDetected;
  const statusText = hasAlert ? "Warning" : "Good";
  const statusTone = hasAlert ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700";
  const cardTone = hasAlert
    ? "from-amber-500 to-amber-400 border-amber-300/70"
    : "from-emerald-500 to-emerald-400 border-emerald-300/70";

  return (
    <button
      type="button"
      onClick={() => onSelect(zone.id)}
      className={`group relative w-full overflow-hidden rounded-2xl border bg-gradient-to-br p-4 text-left text-white transition-all duration-200 ${cardTone} ${
        isActive
          ? "scale-[1.01] ring-2 ring-emerald-100 shadow-[0_14px_28px_rgba(16,185,129,0.26)]"
          : "shadow-[0_10px_24px_rgba(16,185,129,0.2)] hover:scale-[1.01] hover:shadow-[0_14px_26px_rgba(16,185,129,0.24)]"
      }`}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/18">
          <Sprout size={16} />
        </span>

        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/18 transition-transform group-hover:translate-x-[1px] group-hover:-translate-y-[1px]">
          <ArrowUpRight size={16} />
        </span>
      </div>

      <div>
        <p className="text-xl font-medium leading-tight">{zone.name}</p>
        <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-white/80">
          {zone.mapPosition.code} - {zone.crop}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="text-[3rem] font-semibold leading-none tracking-tight">{health}%</span>
        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${statusTone}`}>
          {statusText}
        </span>
      </div>

      <p className="mt-3 max-w-[18ch] text-[15px] leading-snug text-white/90">
        {hasAlert
          ? "Potential stress detected, review this zone in detail."
          : "Your plants are thriving and showing excellent health."}
      </p>
    </button>
  );
}
