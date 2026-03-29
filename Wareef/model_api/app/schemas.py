from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field

GrowthStage = Literal["Seedling", "Vegetative", "Flowering", "Fruiting", "Harvest"]
IrrigationMode = Literal["ON", "OFF"]
VentilationMode = Literal["OPEN", "CLOSED", "BOOST"]


class SensorReadings(BaseModel):
    temperature_c: float = Field(..., ge=0, le=60)
    humidity_pct: int = Field(..., ge=0, le=100)
    soil_moisture_pct: int = Field(..., ge=0, le=100)


class PredictIrrigationRequest(BaseModel):
    zone_id: str
    sensors: Optional[SensorReadings] = None


class PredictIrrigationResponse(BaseModel):
    zone_id: str
    irrigation: IrrigationMode
    timestamp: str


class DetectDiseaseRequest(BaseModel):
    image_ref: str
    zone_id: Optional[str] = None


class DetectDiseaseResponse(BaseModel):
    detected: bool
    confidence: float
    label: str
    timestamp: str


class PredictGrowthRequest(BaseModel):
    image_ref: str
    zone_id: Optional[str] = None


class PredictGrowthResponse(BaseModel):
    growth_stage: GrowthStage
    timestamp: str


class PredictVentilationRequest(BaseModel):
    zone_id: str
    sensors: Optional[SensorReadings] = None


class PredictVentilationResponse(BaseModel):
    zone_id: str
    ventilation: VentilationMode
    timestamp: str


class ZoneAiState(BaseModel):
    irrigation: IrrigationMode
    disease_detected: bool
    disease_confidence: float
    growth_stage: GrowthStage
    ventilation: VentilationMode


class ZoneSimulationState(BaseModel):
    zone_id: str
    sensors: SensorReadings
    ai: ZoneAiState
    timestamp: str


class SimulationStateResponse(BaseModel):
    zones: list[ZoneSimulationState]
    timestamp: str
