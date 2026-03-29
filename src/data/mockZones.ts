import type { Zone } from "@/types/zone";

export const mockZones: Zone[] = [
  {
    id: "zone-a1",
    name: "North Bay A1",
    crop: "Strawberry",
    sensors: {
      temperatureC: 23.6,
      humidityPct: 68,
      soilMoisturePct: 44,
    },
    ai: {
      irrigation: "ON",
      diseaseDetected: false,
      growthStage: "Vegetative",
      ventilation: "OPEN",
    },
    imageSample: "leaf_strawberry_a1_healthy",
    mapPosition: {
      code: "A1",
      top: "28%",
      left: "24%",
    },
  },
  {
    id: "zone-a2",
    name: "North Bay A2",
    crop: "Strawberry",
    sensors: {
      temperatureC: 24.2,
      humidityPct: 64,
      soilMoisturePct: 39,
    },
    ai: {
      irrigation: "OFF",
      diseaseDetected: false,
      growthStage: "Flowering",
      ventilation: "OPEN",
    },
    imageSample: "leaf_strawberry_a2_normal",
    mapPosition: {
      code: "A2",
      top: "29%",
      left: "47%",
    },
  },
  {
    id: "zone-b1",
    name: "Central Bay B1",
    crop: "Strawberry",
    sensors: {
      temperatureC: 21.9,
      humidityPct: 71,
      soilMoisturePct: 52,
    },
    ai: {
      irrigation: "OFF",
      diseaseDetected: true,
      growthStage: "Vegetative",
      ventilation: "BOOST",
    },
    imageSample: "leaf_strawberry_b1_spot_alert",
    mapPosition: {
      code: "B1",
      top: "46%",
      left: "30%",
    },
  },
  {
    id: "zone-b2",
    name: "Central Bay B2",
    crop: "Strawberry",
    sensors: {
      temperatureC: 25.1,
      humidityPct: 61,
      soilMoisturePct: 36,
    },
    ai: {
      irrigation: "ON",
      diseaseDetected: false,
      growthStage: "Fruiting",
      ventilation: "CLOSED",
    },
    imageSample: "leaf_strawberry_b2_fruiting",
    mapPosition: {
      code: "B2",
      top: "48%",
      left: "56%",
    },
  },
  {
    id: "zone-c1",
    name: "South Bay C1",
    crop: "Strawberry",
    sensors: {
      temperatureC: 22.8,
      humidityPct: 66,
      soilMoisturePct: 41,
    },
    ai: {
      irrigation: "ON",
      diseaseDetected: false,
      growthStage: "Flowering",
      ventilation: "OPEN",
    },
    imageSample: "leaf_strawberry_c1_flower",
    mapPosition: {
      code: "C1",
      top: "66%",
      left: "35%",
    },
  },
  {
    id: "zone-c2",
    name: "South Bay C2",
    crop: "Strawberry",
    sensors: {
      temperatureC: 23.1,
      humidityPct: 69,
      soilMoisturePct: 47,
    },
    ai: {
      irrigation: "OFF",
      diseaseDetected: false,
      growthStage: "Harvest",
      ventilation: "OPEN",
    },
    imageSample: "leaf_strawberry_c2_ready",
    mapPosition: {
      code: "C2",
      top: "68%",
      left: "62%",
    },
  },
];
