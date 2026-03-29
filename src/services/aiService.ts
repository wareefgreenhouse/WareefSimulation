import type { GrowthStage, IrrigationMode, VentilationMode } from "@/types/zone";

export type DiseaseDetectionResult = {
  detected: boolean;
  confidence: number;
  label: string;
};

export type ZoneSimulationSnapshot = {
  zoneId: string;
  sensors: {
    temperatureC: number;
    humidityPct: number;
    soilMoisturePct: number;
  };
  ai: {
    irrigation: IrrigationMode;
    diseaseDetected: boolean;
    diseaseConfidence: number;
    growthStage: GrowthStage;
    ventilation: VentilationMode;
  };
  timestamp: string;
};

export type AllZonesSimulationSnapshot = {
  zones: ZoneSimulationSnapshot[];
  timestamp: string;
};

const API_BASE = process.env.NEXT_PUBLIC_WAREEF_API_BASE_URL?.replace(/\/$/, "") ?? "";
const REQUEST_TIMEOUT_MS = 1800;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const irrigationMock: Record<string, IrrigationMode> = {
  "zone-a1": "ON",
  "zone-a2": "OFF",
  "zone-b1": "OFF",
  "zone-b2": "ON",
  "zone-c1": "ON",
  "zone-c2": "OFF",
};

const ventilationMock: Record<string, VentilationMode> = {
  "zone-a1": "OPEN",
  "zone-a2": "OPEN",
  "zone-b1": "BOOST",
  "zone-b2": "CLOSED",
  "zone-c1": "OPEN",
  "zone-c2": "OPEN",
};

const growthStages: GrowthStage[] = [
  "Seedling",
  "Vegetative",
  "Flowering",
  "Fruiting",
  "Harvest",
];

async function postJson<T>(path: string, body: unknown): Promise<T | null> {
  if (!API_BASE) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function getJson<T>(path: string): Promise<T | null> {
  if (!API_BASE) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    return (await response.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function predictIrrigationLocal(zoneId: string): Promise<IrrigationMode> {
  await pause(220);
  return irrigationMock[zoneId] ?? "OFF";
}

async function detectDiseaseLocal(image: string | Blob): Promise<DiseaseDetectionResult> {
  await pause(260);

  const sample = typeof image === "string" ? image.toLowerCase() : "blob-sample";
  const isAlert = sample.includes("spot") || sample.includes("alert");

  return {
    detected: isAlert,
    confidence: isAlert ? 0.88 : 0.12,
    label: isAlert ? "Leaf Spot Risk" : "No Active Signs",
  };
}

async function getGrowthStageLocal(image: string | Blob): Promise<GrowthStage> {
  await pause(200);

  if (typeof image !== "string") {
    return "Vegetative";
  }

  const normalized = image.toLowerCase();

  if (normalized.includes("ready") || normalized.includes("harvest")) {
    return "Harvest";
  }

  if (normalized.includes("flower")) {
    return "Flowering";
  }

  if (normalized.includes("fruit")) {
    return "Fruiting";
  }

  return growthStages[(normalized.length + 1) % growthStages.length];
}

async function getVentilationStatusLocal(zoneId: string): Promise<VentilationMode> {
  await pause(180);
  return ventilationMock[zoneId] ?? "OPEN";
}

export async function predictIrrigation(zoneId: string): Promise<IrrigationMode> {
  const response = await postJson<{ irrigation: IrrigationMode }>("/predict/irrigation", {
    zone_id: zoneId,
  });

  if (response?.irrigation) {
    return response.irrigation;
  }

  return predictIrrigationLocal(zoneId);
}

export async function detectDisease(image: string | Blob): Promise<DiseaseDetectionResult> {
  if (typeof image === "string") {
    const response = await postJson<{
      detected: boolean;
      confidence: number;
      label: string;
    }>("/predict/disease", {
      image_ref: image,
    });

    if (response) {
      return response;
    }
  }

  return detectDiseaseLocal(image);
}

export async function getGrowthStage(image: string | Blob): Promise<GrowthStage> {
  if (typeof image === "string") {
    const response = await postJson<{ growth_stage: GrowthStage }>("/predict/growth", {
      image_ref: image,
    });

    if (response?.growth_stage) {
      return response.growth_stage;
    }
  }

  return getGrowthStageLocal(image);
}

export async function getVentilationStatus(zoneId: string): Promise<VentilationMode> {
  const response = await postJson<{ ventilation: VentilationMode }>("/predict/ventilation", {
    zone_id: zoneId,
  });

  if (response?.ventilation) {
    return response.ventilation;
  }

  return getVentilationStatusLocal(zoneId);
}

export async function getZoneSimulationSnapshot(zoneId: string): Promise<ZoneSimulationSnapshot | null> {
  const response = await getJson<{
    zone_id: string;
    sensors: {
      temperature_c: number;
      humidity_pct: number;
      soil_moisture_pct: number;
    };
    ai: {
      irrigation: IrrigationMode;
      disease_detected: boolean;
      disease_confidence: number;
      growth_stage: GrowthStage;
      ventilation: VentilationMode;
    };
    timestamp: string;
  }>(`/simulation/zone/${zoneId}`);

  if (!response) {
    return null;
  }

  return {
    zoneId: response.zone_id,
    sensors: {
      temperatureC: response.sensors.temperature_c,
      humidityPct: response.sensors.humidity_pct,
      soilMoisturePct: response.sensors.soil_moisture_pct,
    },
    ai: {
      irrigation: response.ai.irrigation,
      diseaseDetected: response.ai.disease_detected,
      diseaseConfidence: response.ai.disease_confidence,
      growthStage: response.ai.growth_stage,
      ventilation: response.ai.ventilation,
    },
    timestamp: response.timestamp,
  };
}

export async function getAllZonesSimulationSnapshot(): Promise<AllZonesSimulationSnapshot | null> {
  const response = await getJson<{
    zones: Array<{
      zone_id: string;
      sensors: {
        temperature_c: number;
        humidity_pct: number;
        soil_moisture_pct: number;
      };
      ai: {
        irrigation: IrrigationMode;
        disease_detected: boolean;
        disease_confidence: number;
        growth_stage: GrowthStage;
        ventilation: VentilationMode;
      };
      timestamp: string;
    }>;
    timestamp: string;
  }>("/simulation/zones");

  if (!response) {
    return null;
  }

  return {
    zones: response.zones.map((zone) => ({
      zoneId: zone.zone_id,
      sensors: {
        temperatureC: zone.sensors.temperature_c,
        humidityPct: zone.sensors.humidity_pct,
        soilMoisturePct: zone.sensors.soil_moisture_pct,
      },
      ai: {
        irrigation: zone.ai.irrigation,
        diseaseDetected: zone.ai.disease_detected,
        diseaseConfidence: zone.ai.disease_confidence,
        growthStage: zone.ai.growth_stage,
        ventilation: zone.ai.ventilation,
      },
      timestamp: zone.timestamp,
    })),
    timestamp: response.timestamp,
  };
}
