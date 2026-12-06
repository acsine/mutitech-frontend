"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type NearbySortKey = "distance" | "urgency" | "age";

type GeoPreferencesState = {
  latitude: number | null;
  longitude: number | null;
  radiusKm: number;
  sort: NearbySortKey;
  setPosition: (lat: number, lng: number) => void;
  setRadiusKm: (km: number) => void;
  setSort: (sort: NearbySortKey) => void;
};

export const useGeoPreferencesStore = create<GeoPreferencesState>()(
  persist(
    (set) => ({
      latitude: null,
      longitude: null,
      radiusKm: 10,
      sort: "distance",
      setPosition: (latitude, longitude) => set({ latitude, longitude }),
      setRadiusKm: (radiusKm) => set({ radiusKm }),
      setSort: (sort) => set({ sort }),
    }),
    { name: "mt-technician-geo-preferences" },
  ),
);
