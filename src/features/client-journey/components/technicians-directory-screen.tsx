"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { ClientShell } from "@/features/client-journey/components/client-shell";
import { useTechnicianDirectory } from "@/features/client-journey/hooks/use-technician-directory";
import { techniciansForMap } from "@/features/client-journey/lib/technicians-for-map";
import { TechniciansMapErrorBoundary } from "@/features/client-journey/components/technicians-map-error-boundary";
import { DEFAULT_TECHNICIAN_SEARCH_RADIUS_KM } from "@/features/client-journey/lib/technician-search-radius";
import { TechnicianDirectorySidebar } from "@/features/client-journey/components/technician-directory-sidebar";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";

const DOUALA_FALLBACK = { lat: 4.0511, lng: 9.7679 } as const;

const TechniciansLeafletMap = dynamic(
  () =>
    import("@/features/client-journey/components/technicians-leaflet-map").then(
      (m) => m.TechniciansLeafletMap,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex h-full min-h-[min(420px,55vh)] items-center justify-center rounded-[var(--radius-lg)] border border-hairline bg-canvas text-sm text-muted"
        role="status"
      >
        …
      </div>
    ),
  },
);

export function TechniciansDirectoryScreen() {
  const t = useTranslations("ClientJourney.directory");
  const [specialtyId, setSpecialtyId] = useState<string | undefined>();
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  const apiSearch =
    debouncedSearch.trim().length >= 3 ? debouncedSearch.trim() : undefined;
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const mapCenter = coords ?? DOUALA_FALLBACK;
  const radiusKm = DEFAULT_TECHNICIAN_SEARCH_RADIUS_KM;

  // Annuaire complet côté API ; géoloc sert au tri / filtre client (évite liste vide après getCurrentPosition).
  const directory = useTechnicianDirectory({
    specialtyId,
    search: apiSearch,
    limit: 30,
  });

  const mapItems = useMemo(() => {
    const all = directory.data?.pages.flatMap((p) => p.items) ?? [];
    return techniciansForMap(all, mapCenter);
  }, [directory.data?.pages, mapCenter.lat, mapCenter.lng]);

  /** Liste sidebar : priorité au rayon, sinon les plus proches (comme l’accueil). */
  const { sidebarItems, showFarRadiusHint } = useMemo(() => {
    const within = mapItems.filter((tech) => (tech.distance_km ?? 0) <= radiusKm);
    const list = within.length > 0 ? within : mapItems;
    const farHint =
      coords != null && mapItems.length > 0 && within.length === 0 && list.length > 0;
    return { sidebarItems: list, showFarRadiusHint: farHint };
  }, [mapItems, radiusKm, coords]);

  const searchPending =
    searchInput.trim().length >= 3 &&
    (searchInput.trim() !== debouncedSearch.trim() || directory.isFetching);

  const locate = useCallback(
    (options?: { silent?: boolean }) => {
      setGeoError(null);
      if (!navigator.geolocation) {
        setGeoError(t("geolocationUnsupported"));
        return;
      }
      if (!options?.silent) setGeoLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setGeoLoading(false);
        },
        () => {
          setGeoError(t("geolocationDenied"));
          setGeoLoading(false);
        },
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
      );
    },
    [t],
  );

  useEffect(() => {
    locate({ silent: true });
  }, [locate]);

  const sidebarProps = {
    searchInput,
    onSearchChange: setSearchInput,
    searchPending,
    specialtyId,
    onSpecialtyChange: setSpecialtyId,
    geoLoading,
    onLocate: () => locate(),
    geoError,
    items: sidebarItems,
    showFarRadiusHint,
    radiusKm,
    directory,
  };

  return (
    <ClientShell layout="wide">
      <div className="flex min-h-0 flex-1 flex-col gap-3 lg:gap-4 lg:overflow-hidden">
        <Header
          title={t("title")}
          subtitle={t("subtitle")}
          className="shrink-0 rounded-[var(--radius-lg)] border border-hairline lg:py-2.5"
        />
        <div className="flex min-h-0 flex-1 flex-col gap-4 lg:flex-row lg:overflow-hidden">
          <div className="relative min-h-[min(320px,45vh)] min-w-0 flex-1 lg:min-h-0">
            <TechniciansMapErrorBoundary namespace="directory">
              <div className="h-full min-h-[inherit] lg:min-h-0">
                <TechniciansLeafletMap
                  userPosition={mapCenter}
                  technicians={sidebarItems}
                  technicianPopups={false}
                  markerShowDistance={false}
                  className="h-full min-h-[inherit] shadow-[var(--shadow-1)] lg:min-h-0"
                  mapClassName="h-full min-h-[inherit] lg:min-h-0"
                  labels={{
                    mapAria: t("mapAria"),
                    youAreHere: t("youAreHere"),
                    viewProfile: t("viewProfile"),
                    distanceKm: (km) => t("distanceKm", { km: km.toFixed(1) }),
                    verified: t("verified"),
                    rating: (value) => t("rating", { value: value.toFixed(1) }),
                  }}
                />
              </div>
            </TechniciansMapErrorBoundary>
          </div>

          <aside
            className="flex max-h-[min(520px,55vh)] w-full shrink-0 flex-col lg:max-h-none lg:min-h-0 lg:w-[22rem] xl:w-96"
            aria-label={t("sidebarTitle")}
          >
            <TechnicianDirectorySidebar
              {...sidebarProps}
              className="h-full max-h-[inherit] w-full min-h-0 lg:max-h-none"
            />
          </aside>
        </div>
      </div>
    </ClientShell>
  );
}