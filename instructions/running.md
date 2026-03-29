# Running Guide

## What Runs Where

- Frontend: Next.js app in `smart-greenhouse-dashboard`
- AI/Simulation API: FastAPI app in `../Wareef/model_api`

The frontend reads:

```bash
NEXT_PUBLIC_WAREEF_API_BASE_URL=http://localhost:8000
```

from `.env.local`.

## Start Locally

## 1) Start model/simulation API (Terminal 1)

```bash
cd ../Wareef/model_api
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Health check:

```bash
curl http://localhost:8000/health
```

## 2) Start dashboard (Terminal 2)

```bash
cd smart-greenhouse-dashboard
npm install
npm run dev
```

Open `http://localhost:3000/dashboard`.

## Live Update Behavior (Current)

- Dashboard-wide live zone refresh: every `10s`
  - File: `src/features/dashboard/DashboardLiveClient.tsx`
  - Uses: `GET /simulation/zones`
- Zone modal live refresh: every `10s`
  - File: `src/features/zones/ZoneDetailsPanel.tsx`
  - Uses: `GET /simulation/zone/{zone_id}`

This is intentionally reduced to avoid hammering the API.

## If You Want Even Lower Load

- Increase polling interval from `10000` to `15000` or `20000` in:
  - `src/features/dashboard/DashboardLiveClient.tsx`
  - `src/features/zones/ZoneDetailsPanel.tsx`
- Keep using snapshot endpoints instead of 4 separate prediction calls per tick.

## Push/Repo Notes (Important)

It is safe to keep frontend + AI backend in one repo (monorepo style), but keep them as separate services.

- Good:
  - `smart-greenhouse-dashboard/` (Next.js frontend)
  - `backend/model_api/` (Python FastAPI model service)
- Risky:
  - Trying to run Python model inference directly inside Next.js runtime.

Before pushing, ensure:

- `.env.local` is not committed
- `.venv/`, `__pycache__/`, model artifacts, and large checkpoints are ignored
- No secrets are stored in any `NEXT_PUBLIC_*` variable

## Fallback Behavior

If API is down/unreachable, `src/services/aiService.ts` falls back to local mock outputs so UI still runs.
