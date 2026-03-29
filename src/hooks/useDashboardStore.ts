"use client";

import { create } from "zustand";

type DashboardState = {
  selectedZoneId: string | null;
  isDetailsOpen: boolean;
  openZone: (zoneId: string) => void;
  closeDetails: () => void;
};

export const useDashboardStore = create<DashboardState>((set) => ({
  selectedZoneId: null,
  isDetailsOpen: false,
  openZone: (zoneId) =>
    set({
      selectedZoneId: zoneId,
      isDetailsOpen: true,
    }),
  closeDetails: () =>
    set({
      isDetailsOpen: false,
    }),
}));
