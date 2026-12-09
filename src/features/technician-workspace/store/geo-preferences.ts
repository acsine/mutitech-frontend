"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type NearbySortKey = "distance" | "urgency" | "age";

/** Valeurs proposées pour le filtre distance (km). `null` = aucun filtre. */
export const DISTANCE_FILTER_OPTIONS = [null, 10, 25, 50, 100] as const;

type GeoPreferencesState = {
  latitude: number | null;
  longitude: number | null;
  /** Filtre affichage : distance max depuis le point de référence ; null = toutes les demandes. */
  distanceFilterKm: number | null;
  sort: NearbySortKey;
  setPosition: (lat: number, lng: number) => void;
  setDistanceFilterKm: (km: number | null) => void;
  setSort: (sort: NearbySortKey) => void;
};

export const useGeoPreferencesStore = create<GeoPreferencesState>()(
  persist(
    (set) => ({
      latitude: null,
      longitude: null,
      distanceFilterKm: null,
      sort: "distance",
      setPosition: (latitude, longitude) => set({ latitude, longitude }),
      setDistanceFilterKm: (distanceFilterKm) => set({ distanceFilterKm }),
      setSort: (sort) => set({ sort }),
    }),
    {
      name: "mt-technician-geo-preferences",
      version: 2,
      migrate: (persisted) => {
        const state = persisted as Partial<GeoPreferencesState> & { radiusKm?: number };
        return {
          latitude: state.latitude ?? null,
          longitude: state.longitude ?? null,
          distanceFilterKm: null,
          sort: state.sort ?? "distance",
        };
      },
    },
  ),
);