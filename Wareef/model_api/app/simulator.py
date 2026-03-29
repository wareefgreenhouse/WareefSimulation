from __future__ import annotations

import random
from dataclasses import dataclass
from datetime import datetime, timezone

from .schemas import GrowthStage, IrrigationMode, SensorReadings, VentilationMode

STAGES: list[GrowthStage] = ["Seedling", "Vegetative", "Flowering", "Fruiting", "Harvest"]


@dataclass
class ZoneState:
    zone_id: str
    sensors: SensorReadings
    irrigation: IrrigationMode
    disease_detected: bool
    disease_confidence: float
    growth_stage: GrowthStage
    ventilation: VentilationMode
    image_ref: str


class GreenhouseSimulator:
    def __init__(self) -> None:
        self._zones: dict[str, ZoneState] = {
            "zone-a1": ZoneState(
                zone_id="zone-a1",
                sensors=SensorReadings(temperature_c=23.6, humidity_pct=68, soil_moisture_pct=44),
                irrigation="ON",
                disease_detected=False,
                disease_confidence=0.13,
                growth_stage="Vegetative",
                ventilation="OPEN",
                image_ref="leaf_strawberry_a1_healthy",
            ),
            "zone-a2": ZoneState(
                zone_id="zone-a2",
                sensors=SensorReadings(temperature_c=24.2, humidity_pct=64, soil_moisture_pct=39),
                irrigation="OFF",
                disease_detected=False,
                disease_confidence=0.12,
                growth_stage="Flowering",
                ventilation="OPEN",
                image_ref="leaf_strawberry_a2_normal",
            ),
            "zone-b1": ZoneState(
                zone_id="zone-b1",
                sensors=SensorReadings(temperature_c=21.9, humidity_pct=71, soil_moisture_pct=52),
                irrigation="OFF",
                disease_detected=True,
                disease_confidence=0.83,
                growth_stage="Vegetative",
                ventilation="BOOST",
                image_ref="leaf_strawberry_b1_spot_alert",
            ),
            "zone-b2": ZoneState(
                zone_id="zone-b2",
                sensors=SensorReadings(temperature_c=25.1, humidity_pct=61, soil_moisture_pct=36),
                irrigation="ON",
                disease_detected=False,
                disease_confidence=0.14,
                growth_stage="Fruiting",
                ventilation="CLOSED",
                image_ref="leaf_strawberry_b2_fruiting",
            ),
            "zone-c1": ZoneState(
                zone_id="zone-c1",
                sensors=SensorReadings(temperature_c=22.8, humidity_pct=66, soil_moisture_pct=41),
                irrigation="ON",
                disease_detected=False,
                disease_confidence=0.11,
                growth_stage="Flowering",
                ventilation="OPEN",
                image_ref="leaf_strawberry_c1_flower",
            ),
            "zone-c2": ZoneState(
                zone_id="zone-c2",
                sensors=SensorReadings(temperature_c=23.1, humidity_pct=69, soil_moisture_pct=47),
                irrigation="OFF",
                disease_detected=False,
                disease_confidence=0.1,
                growth_stage="Harvest",
                ventilation="OPEN",
                image_ref="leaf_strawberry_c2_ready",
            ),
        }

    @staticmethod
    def _ts() -> str:
        return datetime.now(timezone.utc).isoformat()

    @staticmethod
    def _clamp(value: float, min_value: float, max_value: float) -> float:
        return max(min_value, min(max_value, value))

    def _update_zone(self, zone: ZoneState, image_ref: str | None = None) -> ZoneState:
        zone.image_ref = image_ref or zone.image_ref

        zone.sensors.temperature_c = round(
            self._clamp(zone.sensors.temperature_c + random.uniform(-0.3, 0.3), 18.0, 31.0),
            1,
        )
        zone.sensors.humidity_pct = int(
            self._clamp(zone.sensors.humidity_pct + random.uniform(-1.4, 1.4), 48, 84),
        )
        zone.sensors.soil_moisture_pct = int(
            self._clamp(zone.sensors.soil_moisture_pct + random.uniform(-2.0, 2.0), 24, 72),
        )

        zone.irrigation = "ON" if zone.sensors.soil_moisture_pct < 40 else "OFF"
        zone.ventilation = "BOOST" if zone.sensors.humidity_pct > 70 else "CLOSED" if zone.sensors.humidity_pct < 56 else "OPEN"

        ref = zone.image_ref.lower()
        if "spot" in ref or "alert" in ref:
            zone.disease_detected = True
            zone.disease_confidence = round(self._clamp(0.78 + random.uniform(-0.08, 0.1), 0, 0.97), 2)
        else:
            zone.disease_detected = zone.sensors.humidity_pct > 78 and random.random() < 0.2
            zone.disease_confidence = round(0.69 + random.uniform(-0.06, 0.2), 2) if zone.disease_detected else round(0.08 + random.uniform(0, 0.13), 2)

        if "harvest" in ref or "ready" in ref:
            zone.growth_stage = "Harvest"
        elif "fruit" in ref:
            zone.growth_stage = "Fruiting"
        elif "flower" in ref:
            zone.growth_stage = "Flowering"
        else:
            stage_idx = STAGES.index(zone.growth_stage)
            if random.random() < 0.08:
                zone.growth_stage = STAGES[min(stage_idx + 1, len(STAGES) - 1)]

        return zone

    def _get_or_raise(self, zone_id: str) -> ZoneState:
        try:
            return self._zones[zone_id]
        except KeyError as exc:
            raise KeyError(f"Unknown zone_id: {zone_id}") from exc

    def predict_irrigation(self, zone_id: str, sensors: SensorReadings | None = None) -> tuple[IrrigationMode, str]:
        zone = self._get_or_raise(zone_id)
        if sensors:
            zone.sensors = sensors
        zone = self._update_zone(zone)
        return zone.irrigation, self._ts()

    def detect_disease(self, image_ref: str, zone_id: str | None = None) -> tuple[bool, float, str, str]:
        if zone_id and zone_id in self._zones:
            zone = self._update_zone(self._zones[zone_id], image_ref=image_ref)
            detected = zone.disease_detected
            confidence = zone.disease_confidence
        else:
            ref = image_ref.lower()
            detected = "spot" in ref or "alert" in ref
            confidence = round(0.83 + random.uniform(-0.08, 0.09), 2) if detected else round(0.09 + random.uniform(0, 0.14), 2)

        label = "Leaf Spot Risk" if detected else "No Active Signs"
        return detected, confidence, label, self._ts()

    def predict_growth(self, image_ref: str, zone_id: str | None = None) -> tuple[GrowthStage, str]:
        if zone_id and zone_id in self._zones:
            zone = self._update_zone(self._zones[zone_id], image_ref=image_ref)
            return zone.growth_stage, self._ts()

        ref = image_ref.lower()
        if "ready" in ref or "harvest" in ref:
            return "Harvest", self._ts()
        if "fruit" in ref:
            return "Fruiting", self._ts()
        if "flower" in ref:
            return "Flowering", self._ts()
        return "Vegetative", self._ts()

    def predict_ventilation(self, zone_id: str, sensors: SensorReadings | None = None) -> tuple[VentilationMode, str]:
        zone = self._get_or_raise(zone_id)
        if sensors:
            zone.sensors = sensors
        zone = self._update_zone(zone)
        return zone.ventilation, self._ts()

    def get_zone_state(self, zone_id: str) -> tuple[ZoneState, str]:
        zone = self._update_zone(self._get_or_raise(zone_id))
        return zone, self._ts()

    def get_all_states(self) -> tuple[list[ZoneState], str]:
        states: list[ZoneState] = []
        for zone in self._zones.values():
            states.append(self._update_zone(zone))
        return states, self._ts()


simulator = GreenhouseSimulator()
