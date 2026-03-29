"use client";

import Image from "next/image";
import {
  Activity,
  Camera,
  Circle,
  Droplets,
  HeartPulse,
  Leaf,
  ShieldAlert,
  Thermometer,
  Waves,
  Wind,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useDashboardStore } from "@/hooks/useDashboardStore";
import { useSelectedZone } from "@/hooks/useSelectedZone";
import { calculateZoneHealthFromState } from "@/features/zones/healthScore";
import {
  getZoneSimulationSnapshot,
} from "@/services/aiService";
import type { SensorReadings, Zone, ZoneAiState } from "@/types/zone";

type ZoneDetailsModalProps = {
  zones: Zone[];
};

type PanelAiState = ZoneAiState & {
  diseaseConfidence?: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function randomInRange(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

export function ZoneDetailsPanel({ zones }: ZoneDetailsModalProps) {
  const isDetailsOpen = useDashboardStore((state) => state.isDetailsOpen);
  const closeDetails = useDashboardStore((state) => state.closeDetails);
  const selectedZone = useSelectedZone(zones);

  const [panelAi, setPanelAi] = useState<PanelAiState | null>(null);
  const [liveSensors, setLiveSensors] = useState<SensorReadings | null>(null);
  const [liveZoneId, setLiveZoneId] = useState<string | null>(null);
  const [healthScore, setHealthScore] = useState<number>(0);
  const [isPredicting, setIsPredicting] = useState(false);
  const [isFlash, setIsFlash] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("--:--:--");
  const latestSensorsRef = useRef<SensorReadings | null>(null);

  useEffect(() => {
    latestSensorsRef.current = liveSensors;
  }, [liveSensors]);

  useEffect(() => {
    let active = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let flashTimeout: ReturnType<typeof setTimeout> | null = null;

    async function refreshSnapshot() {
      if (!selectedZone || !isDetailsOpen) {
        return;
      }

      const baseSensors =
        liveZoneId === selectedZone.id && latestSensorsRef.current
          ? latestSensorsRef.current
          : selectedZone.sensors;
      const nextSensors: SensorReadings = {
        temperatureC: clamp(baseSensors.temperatureC + randomInRange(-0.35, 0.35), 18.5, 31),
        humidityPct: Math.round(clamp(baseSensors.humidityPct + randomInRange(-1.7, 1.7), 48, 84)),
        soilMoisturePct: Math.round(clamp(baseSensors.soilMoisturePct + randomInRange(-2.2, 2.2), 24, 72)),
      };

      setIsPredicting(true);

      const snapshot = await getZoneSimulationSnapshot(selectedZone.id);

      if (!active) {
        return;
      }

      let finalSensors = nextSensors;
      let aiSnapshot: PanelAiState;

      if (snapshot) {
        finalSensors = snapshot.sensors;
        aiSnapshot = {
          irrigation: snapshot.ai.irrigation,
          diseaseDetected: snapshot.ai.diseaseDetected,
          diseaseConfidence: snapshot.ai.diseaseConfidence,
          growthStage: snapshot.ai.growthStage,
          ventilation: snapshot.ai.ventilation,
        };
      } else {
        const imageRef = selectedZone.imageSample.toLowerCase();
        const irrigation =
          nextSensors.soilMoisturePct < 40 ? "ON" : nextSensors.soilMoisturePct > 50 ? "OFF" : "OFF";
        const ventilation =
          nextSensors.humidityPct > 70 ? "BOOST" : nextSensors.humidityPct < 56 ? "CLOSED" : "OPEN";
        const diseaseDetected = imageRef.includes("spot") || imageRef.includes("alert") || nextSensors.humidityPct > 76;
        const diseaseConfidence = diseaseDetected
          ? clamp(0.69 + randomInRange(-0.06, 0.2), 0.55, 0.97)
          : clamp(0.08 + randomInRange(0, 0.12), 0.04, 0.35);
        const growthStage = imageRef.includes("ready") || imageRef.includes("harvest")
          ? "Harvest"
          : imageRef.includes("fruit")
            ? "Fruiting"
            : imageRef.includes("flower")
              ? "Flowering"
              : "Vegetative";

        aiSnapshot = {
          irrigation,
          diseaseDetected,
          diseaseConfidence,
          growthStage,
          ventilation,
        };
      }

      setLiveSensors(finalSensors);
      setLiveZoneId(selectedZone.id);
      setPanelAi(aiSnapshot);
      setHealthScore(calculateZoneHealthFromState(aiSnapshot, finalSensors));
      setIsPredicting(false);
      setLastUpdated(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }),
      );

      setIsFlash(true);
      if (flashTimeout) {
        clearTimeout(flashTimeout);
      }
      flashTimeout = setTimeout(() => {
        if (active) {
          setIsFlash(false);
        }
      }, 520);
    }

    refreshSnapshot();
    intervalId = setInterval(refreshSnapshot, 10000);

    return () => {
      active = false;
      if (intervalId) {
        clearInterval(intervalId);
      }
      if (flashTimeout) {
        clearTimeout(flashTimeout);
      }
    };
  }, [isDetailsOpen, liveZoneId, selectedZone]);

  const aiState = selectedZone && liveZoneId === selectedZone.id ? panelAi ?? selectedZone.ai : selectedZone?.ai;
  const sensorState =
    selectedZone && liveZoneId === selectedZone.id ? liveSensors ?? selectedZone.sensors : selectedZone?.sensors;
  const displayedHealth =
    selectedZone && liveZoneId === selectedZone.id
      ? healthScore
      : selectedZone
        ? calculateZoneHealthFromState(selectedZone.ai, selectedZone.sensors)
        : 0;
  const displayDiseaseConfidence = panelAi?.diseaseConfidence ?? (aiState?.diseaseDetected ? 0.72 : 0.12);

  return (
    <div
      className={`fixed inset-0 z-50 transition-all duration-300 ${
        isDetailsOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!isDetailsOpen}
    >
      <button
        type="button"
        className="absolute inset-0 bg-zinc-900/35 backdrop-blur-[3px]"
        aria-label="Close zone modal"
        onClick={closeDetails}
      />

      <div
        className={`absolute left-1/2 top-1/2 w-[min(1180px,95vw)] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-zinc-200 bg-white p-5 shadow-[0_24px_64px_rgba(15,23,42,0.22)] transition-all duration-300 ${
          isDetailsOpen ? "scale-100" : "scale-95"
        }`}
      >
        {!selectedZone || !aiState || !sensorState ? (
          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6 text-zinc-600">Select a zone to view details.</div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)]">
            <section className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black px-3 py-1 text-[11px] font-semibold text-white">
                  <Circle size={8} className={`fill-red-500 text-red-500 ${isFlash ? "animate-pulse" : ""}`} /> LIVE
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700">
                  <Camera size={15} /> Camera 1
                </span>
              </div>

              <div className="relative h-[280px] overflow-hidden rounded-xl border border-zinc-200 bg-black sm:h-[340px]">
                <Image
                  src="/insidegreenhouse.webp"
                  alt="Live greenhouse camera"
                  fill
                  className="object-cover opacity-90"
                  sizes="(min-width: 1024px) 55vw, 100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
                <div className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-[11px] text-white">{selectedZone.name}</div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className={`rounded-xl border border-zinc-200 bg-white p-3 transition-all ${isFlash ? "ring-2 ring-amber-200" : ""}`}>
                  <p className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.1em] text-zinc-500">
                    <Thermometer size={13} /> Temp
                  </p>
                  <p className="mt-1 text-2xl font-bold text-zinc-900">{sensorState.temperatureC.toFixed(1)} C</p>
                </div>
                <div className={`rounded-xl border border-zinc-200 bg-white p-3 transition-all ${isFlash ? "ring-2 ring-sky-200" : ""}`}>
                  <p className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.1em] text-zinc-500">
                    <Droplets size={13} /> Humidity
                  </p>
                  <p className="mt-1 text-2xl font-bold text-zinc-900">{sensorState.humidityPct}%</p>
                </div>
                <div className={`rounded-xl border border-zinc-200 bg-white p-3 transition-all ${isFlash ? "ring-2 ring-cyan-200" : ""}`}>
                  <p className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.1em] text-zinc-500">
                    <Waves size={13} /> Soil
                  </p>
                  <p className="mt-1 text-2xl font-bold text-zinc-900">{sensorState.soilMoisturePct}%</p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-zinc-200 bg-white p-5">
              <div className="mb-5 flex items-start justify-between border-b border-zinc-200 pb-4">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-zinc-500">{selectedZone.mapPosition.code}</p>
                  <h2 className="text-4xl font-bold leading-tight text-zinc-900">{selectedZone.name}</h2>
                  <p className="mt-1 text-2xl font-medium text-zinc-500">{selectedZone.crop}</p>
                </div>

                <button
                  type="button"
                  onClick={closeDetails}
                  className="rounded-lg border border-zinc-200 p-2 text-zinc-500 hover:bg-zinc-100"
                  aria-label="Close"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="mb-5 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <p className="inline-flex items-center gap-1.5 text-base font-semibold text-zinc-700">
                    <HeartPulse size={15} className={`text-emerald-600 ${isFlash ? "animate-pulse" : ""}`} />
                    Overall health
                  </p>
                  <p className="text-2xl font-bold text-zinc-900">{displayedHealth}%</p>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200">
                  <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${displayedHealth}%` }} />
                </div>
              </div>

              <div className="mb-3 flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 text-lg font-bold uppercase tracking-[0.12em] text-zinc-600">
                  <Activity size={17} className={isFlash ? "animate-pulse" : ""} />
                  AI Outputs
                </h3>
                <span className="text-sm font-medium text-zinc-500">
                  {isPredicting ? "Refreshing" : `Live ${lastUpdated}`}
                </span>
              </div>

              <div className="grid gap-3.5">
                <article className={`rounded-xl border border-emerald-200 bg-emerald-50 p-4 transition-all ${isFlash ? "ring-2 ring-emerald-200" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="inline-flex items-center gap-2 text-base font-semibold text-emerald-900">
                      <Droplets size={17} className={isFlash ? "animate-pulse" : ""} />
                      Irrigation
                    </p>
                    <p className="text-xl font-bold text-emerald-950">{aiState.irrigation}</p>
                  </div>
                </article>

                <article className={`rounded-xl border border-rose-200 bg-rose-50 p-4 transition-all ${isFlash ? "ring-2 ring-rose-200" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="inline-flex items-center gap-2 text-base font-semibold text-rose-900">
                      <ShieldAlert size={17} className={isFlash ? "animate-pulse" : ""} />
                      Disease
                    </p>
                    <p className="text-xl font-bold text-rose-950">
                      {aiState.diseaseDetected
                        ? `Alert ${Math.round(displayDiseaseConfidence * 100)}%`
                        : `Clear ${Math.round(displayDiseaseConfidence * 100)}%`}
                    </p>
                  </div>
                </article>

                <article className={`rounded-xl border border-sky-200 bg-sky-50 p-4 transition-all ${isFlash ? "ring-2 ring-sky-200" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="inline-flex items-center gap-2 text-base font-semibold text-sky-900">
                      <Leaf size={17} className={isFlash ? "animate-pulse" : ""} />
                      Growth
                    </p>
                    <p className="text-xl font-bold text-sky-950">{aiState.growthStage}</p>
                  </div>
                </article>

                <article className={`rounded-xl border border-cyan-200 bg-cyan-50 p-4 transition-all ${isFlash ? "ring-2 ring-cyan-200" : ""}`}>
                  <div className="flex items-center justify-between">
                    <p className="inline-flex items-center gap-2 text-base font-semibold text-cyan-900">
                      <Wind size={17} className={isFlash ? "animate-pulse" : ""} />
                      Ventilation
                    </p>
                    <p className="text-xl font-bold text-cyan-950">{aiState.ventilation}</p>
                  </div>
                </article>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
