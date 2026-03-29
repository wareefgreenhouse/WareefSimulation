# Project Structure

```text
smart-greenhouse-dashboard/
  src/
    app/
      dashboard/
        page.tsx
      globals.css
      layout.tsx
      page.tsx
    components/
      layout/
        DashboardHeader.tsx
      ui/
        StatusBadge.tsx
      SummaryStats.tsx
    features/
      ai/
        IrrigationStatus.tsx
        DiseaseDetection.tsx
        GrowthStage.tsx
        VentilationStatus.tsx
      zones/
        ZoneCard.tsx
        ZoneGrid.tsx
        ZoneDetailsPanel.tsx
      greenhouse/
        GreenhouseView.tsx
        ZoneMarker.tsx
    hooks/
      useDashboardStore.ts
      useSelectedZone.ts
    services/
      aiService.ts
    types/
      zone.ts
    data/
      mockZones.ts
  instructions/
    setup.md
    structure.md
    ai-integration.md
    running.md
```

## Why this structure

- `features/` keeps domain logic grouped by capability (`zones`, `ai`, `greenhouse`).
- `components/` holds reusable layout and dashboard UI pieces.
- `hooks/` centralizes global UI state and selection helpers.
- `services/` remains the boundary for AI/backend integration.
- `types/` and `data/` define shared domain models and mock fixtures.

## What was implemented

- Light-mode, image-based greenhouse view using `public/greenhouse.webp`.
- Clickable zone markers overlaid on the image with hover, pulse, and active states.
- Summary stats bar at the top (temperature, humidity, irrigation count, alert count).
- Right-side zone list + details panel synced with marker selection via Zustand.
- Marker colors mapped to zone status: green (healthy), red (alert), blue (irrigation on).
