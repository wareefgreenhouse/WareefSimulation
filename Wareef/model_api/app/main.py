from __future__ import annotations

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .schemas import (
    DetectDiseaseRequest,
    DetectDiseaseResponse,
    PredictGrowthRequest,
    PredictGrowthResponse,
    PredictIrrigationRequest,
    PredictIrrigationResponse,
    PredictVentilationRequest,
    PredictVentilationResponse,
    SimulationStateResponse,
    ZoneAiState,
    ZoneSimulationState,
)
from .simulator import simulator

app = FastAPI(title="Wareef Greenhouse Simulation API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/predict/irrigation", response_model=PredictIrrigationResponse)
def predict_irrigation(payload: PredictIrrigationRequest) -> PredictIrrigationResponse:
    try:
        irrigation, timestamp = simulator.predict_irrigation(payload.zone_id, payload.sensors)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return PredictIrrigationResponse(zone_id=payload.zone_id, irrigation=irrigation, timestamp=timestamp)


@app.post("/predict/disease", response_model=DetectDiseaseResponse)
def detect_disease(payload: DetectDiseaseRequest) -> DetectDiseaseResponse:
    detected, confidence, label, timestamp = simulator.detect_disease(payload.image_ref, payload.zone_id)
    return DetectDiseaseResponse(detected=detected, confidence=confidence, label=label, timestamp=timestamp)


@app.post("/predict/growth", response_model=PredictGrowthResponse)
def predict_growth(payload: PredictGrowthRequest) -> PredictGrowthResponse:
    growth_stage, timestamp = simulator.predict_growth(payload.image_ref, payload.zone_id)
    return PredictGrowthResponse(growth_stage=growth_stage, timestamp=timestamp)


@app.post("/predict/ventilation", response_model=PredictVentilationResponse)
def predict_ventilation(payload: PredictVentilationRequest) -> PredictVentilationResponse:
    try:
        ventilation, timestamp = simulator.predict_ventilation(payload.zone_id, payload.sensors)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return PredictVentilationResponse(zone_id=payload.zone_id, ventilation=ventilation, timestamp=timestamp)


@app.get("/simulation/zone/{zone_id}", response_model=ZoneSimulationState)
def simulation_zone(zone_id: str) -> ZoneSimulationState:
    try:
        zone, timestamp = simulator.get_zone_state(zone_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    return ZoneSimulationState(
        zone_id=zone.zone_id,
        sensors=zone.sensors,
        ai=ZoneAiState(
            irrigation=zone.irrigation,
            disease_detected=zone.disease_detected,
            disease_confidence=zone.disease_confidence,
            growth_stage=zone.growth_stage,
            ventilation=zone.ventilation,
        ),
        timestamp=timestamp,
    )


@app.get("/simulation/zones", response_model=SimulationStateResponse)
def simulation_zones() -> SimulationStateResponse:
    zones, timestamp = simulator.get_all_states()
    return SimulationStateResponse(
        zones=[
            ZoneSimulationState(
                zone_id=zone.zone_id,
                sensors=zone.sensors,
                ai=ZoneAiState(
                    irrigation=zone.irrigation,
                    disease_detected=zone.disease_detected,
                    disease_confidence=zone.disease_confidence,
                    growth_stage=zone.growth_stage,
                    ventilation=zone.ventilation,
                ),
                timestamp=timestamp,
            )
            for zone in zones
        ],
        timestamp=timestamp,
    )
