import {
  AlertTriangle,
  Droplets,
  ShieldCheck,
  Sprout,
  Thermometer,
  Waves,
  Wind,
} from "lucide-react";
import { calculateZoneHealth } from "@/features/zones/healthScore";
import type { Zone } from "@/types/zone";

type SummaryStatsProps = {
  zones: Zone[];
};

function formatOneDecimal(value: number) {
  return value.toFixed(1);
}

export function SummaryStats({ zones }: SummaryStatsProps) {
  const avgTemperature = zones.reduce((sum, zone) => sum + zone.sensors.temperatureC, 0) / zones.length;
  const avgHumidity = zones.reduce((sum, zone) => sum + zone.sensors.humidityPct, 0) / zones.length;
  const avgSoilMoisture = zones.reduce((sum, zone) => sum + zone.sensors.soilMoisturePct, 0) / zones.length;
  const activeIrrigation = zones.filter((zone) => zone.ai.irrigation === "ON").length;
  const activeAlerts = zones.filter((zone) => zone.ai.diseaseDetected).length;
  const highVentZones = zones.filter((zone) => zone.ai.ventilation === "BOOST").length;
  const healthyScore = (zones.reduce((sum, zone) => sum + calculateZoneHealth(zone), 0) / zones.length).toFixed(0);

  const stats = [
    {
      label: "Average Temperature",
      value: `${formatOneDecimal(avgTemperature)} C`,
      icon: Thermometer,
      iconStyle: "bg-orange-50 text-orange-600",
    },
    {
      label: "Average Humidity",
      value: `${formatOneDecimal(avgHumidity)}%`,
      icon: Droplets,
      iconStyle: "bg-sky-50 text-sky-600",
    },
    {
      label: "Average Soil Moisture",
      value: `${formatOneDecimal(avgSoilMoisture)}%`,
      icon: Waves,
      iconStyle: "bg-cyan-50 text-cyan-700",
    },
    {
      label: "Irrigation Active",
      value: `${activeIrrigation}`,
      icon: Sprout,
      iconStyle: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "Active Alerts",
      value: `${activeAlerts}`,
      icon: AlertTriangle,
      iconStyle: "bg-rose-50 text-rose-600",
    },
    {
      label: "Boost Ventilation",
      value: `${highVentZones}`,
      icon: Wind,
      iconStyle: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Avg Health Index",
      value: `${healthyScore}%`,
      icon: ShieldCheck,
      iconStyle: "bg-lime-50 text-lime-700",
    },
  ];

  return (
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <article
            key={stat.label}
            className="rounded-2xl border border-zinc-200 bg-taupe-300 px-4 py-3 shadow-[0_8px_20px_rgba(15,23,42,0.05)]"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">{stat.label}</p>
              <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${stat.iconStyle}`}>
                <Icon size={16} />
              </span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-zinc-900">{stat.value}</p>
          </article>
        );
      })}
    </section>
  );
}
