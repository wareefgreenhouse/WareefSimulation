import type { SensorReadings, Zone, ZoneAiState } from "@/types/zone";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function calculateZoneHealthFromState(ai: ZoneAiState, sensors: SensorReadings) {
  let score = 97;

  if (ai.diseaseDetected) {
    score -= 18;
  }

  if (sensors.soilMoisturePct < 35 || sensors.soilMoisturePct > 68) {
    score -= 8;
  }

  if (sensors.temperatureC < 20 || sensors.temperatureC > 28) {
    score -= 6;
  }

  if (sensors.humidityPct < 55 || sensors.humidityPct > 74) {
    score -= 5;
  }

  return clamp(Math.round(score), 55, 98);
}

export function calculateZoneHealth(zone: Zone) {
  return calculateZoneHealthFromState(zone.ai, zone.sensors);
}
