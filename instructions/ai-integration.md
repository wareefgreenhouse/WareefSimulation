# AI Integration Guide

`src/services/aiService.ts` is now wired to call a backend model/simulation API when available.

## Frontend API configuration

Set this in `.env.local`:

```bash
NEXT_PUBLIC_WAREEF_API_BASE_URL=http://localhost:8000
```

If missing or unreachable, service functions fall back to local mock behavior.

## Current frontend service functions

- `predictIrrigation(zoneId)`
- `detectDisease(image)`
- `getGrowthStage(image)`
- `getVentilationStatus(zoneId)`

## Expected backend endpoints

- `POST /predict/irrigation`
- `POST /predict/disease`
- `POST /predict/growth`
- `POST /predict/ventilation`
- `GET /simulation/zone/{zone_id}`
- `GET /simulation/zones`

## Request/response contract examples

### Irrigation

Request:

```json
{ "zone_id": "zone-a1" }
```

Response:

```json
{ "zone_id": "zone-a1", "irrigation": "ON", "timestamp": "..." }
```

### Disease

Request:

```json
{ "image_ref": "leaf_strawberry_c1_flower" }
```

Response:

```json
{ "detected": false, "confidence": 0.12, "label": "No Active Signs", "timestamp": "..." }
```

## Backend scaffold location

- `../Wareef/model_api/app/main.py`
- `../Wareef/model_api/app/simulator.py`
- `../Wareef/model_api/app/schemas.py`

This scaffold currently simulates model outputs and sensor drift. Replace internals in `simulator.py` with real model inference when ready.
