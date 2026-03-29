# Wareef Model + Simulation API (Scaffold)

This service exposes model-style prediction endpoints and a simulation state feed for the dashboard.

## Quick Start

```bash
cd model_api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Health check:

```bash
curl http://localhost:8000/health
```

## Endpoints

- `POST /predict/irrigation`
- `POST /predict/disease`
- `POST /predict/growth`
- `POST /predict/ventilation`
- `GET /simulation/zone/{zone_id}`
- `GET /simulation/zones`

## Notes

- Current logic is a deterministic simulation scaffold, not final trained model inference.
- Replace logic in `app/simulator.py` with real loaded models when ready.
- Frontend integration expects this service at `NEXT_PUBLIC_WAREEF_API_BASE_URL`.
