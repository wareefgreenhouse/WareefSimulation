# Setup Guide

## Prerequisites

- Node.js 20+
- npm 10+
- Python 3.10+

## 1) Run the Wareef model/simulation API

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

## 2) Configure frontend API URL

Create `.env.local` in `smart-greenhouse-dashboard`:

```bash
NEXT_PUBLIC_WAREEF_API_BASE_URL=http://localhost:8000
```

You can copy from `.env.example`.

## 3) Run the dashboard

```bash
cd smart-greenhouse-dashboard
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev`: start local dev server
- `npm run lint`: run lint checks
- `npm run build`: production build
- `npm run start`: serve production build

## Notes

- App uses Next.js App Router and TypeScript strict mode.
- Root route (`/`) redirects to `/dashboard`.
- If the API is unavailable, frontend AI service gracefully falls back to local mock simulation.
