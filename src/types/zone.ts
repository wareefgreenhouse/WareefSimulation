export type IrrigationMode = "ON" | "OFF";

export type GrowthStage =
  | "Seedling"
  | "Vegetative"
  | "Flowering"
  | "Fruiting"
  | "Harvest";

export type VentilationMode = "OPEN" | "CLOSED" | "BOOST";

export type SensorReadings = {
  temperatureC: number;
  humidityPct: number;
  soilMoisturePct: number;
};

export type ZoneAiState = {
  irrigation: IrrigationMode;
  diseaseDetected: boolean;
  growthStage: GrowthStage;
  ventilation: VentilationMode;
};

export type ZoneMapPosition = {
  code: string;
  top: string;
  left: string;
};

export type Zone = {
  id: string;
  name: string;
  crop: string;
  sensors: SensorReadings;
  ai: ZoneAiState;
  imageSample: string;
  mapPosition: ZoneMapPosition;
};
