"use client";

import { AlertTriangle, Droplets, Leaf } from "lucide-react";
import { useState } from "react";
import type { Zone } from "@/types/zone";

type ZoneMarkerProps = {
  zone: Zone;
  isActive: boolean;
  onSelect: (zoneId: string) => void;
};

function markerTone(zone: Zone) {
  if (zone.ai.diseaseDetected) {
    return {
      dot: "bg-rose-500",
      ring: "ring-rose-100",
      pulse: "bg-rose-400",
      icon: AlertTriangle,
    };
  }

  if (zone.ai.irrigation === "ON") {
    return {
      dot: "bg-blue-500",
      ring: "ring-blue-100",
      pulse: "bg-blue-400",
      icon: Droplets,
    };
  }

  return {
    dot: "bg-emerald-500",
    ring: "ring-emerald-100",
    pulse: "bg-emerald-400",
    icon: Leaf,
  };
}

export function ZoneMarker({ zone, isActive, onSelect }: ZoneMarkerProps) {
  const [isHovered, setIsHovered] = useState(false);
  const tone = markerTone(zone);
  const Icon = tone.icon;

  return (
    <button
      type="button"
      style={{
        top: zone.mapPosition.top,
        left: zone.mapPosition.left,
      }}
      className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsHovered(true)}
      onBlur={() => setIsHovered(false)}
      onClick={() => onSelect(zone.id)}
      aria-label={`Select ${zone.name}`}
      title={zone.name}
    >
      <span className={`absolute inset-0 rounded-full ${tone.pulse} opacity-30 animate-[markerPulse_2.8s_ease-out_infinite]`} />

      <span
        className={`relative inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-white shadow-sm transition-all duration-200 ${tone.dot} ${
          isActive
            ? `scale-115 ring-4 ${tone.ring}`
            : isHovered
              ? "scale-110"
              : "scale-100"
        }`}
      >
        <Icon size={12} strokeWidth={2.3} />
      </span>

      <span
        className={`pointer-events-none absolute left-1/2 top-[-0.5rem] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 shadow-sm transition-opacity duration-150 ${
          isHovered || isActive ? "opacity-100" : "opacity-0"
        }`}
      >
        {zone.mapPosition.code} - {zone.name}
      </span>
    </button>
  );
}
