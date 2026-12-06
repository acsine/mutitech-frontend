"use client";

import { useState } from "react";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import { Eye, MapPin } from "lucide-react";
import { cn } from "@/lib/cn";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TechnicianQueryState } from "./technician-query-state";
import { MapPanel, markersFromNearby } from "./map-panel";
import { LocationPrivacyHint } from "./location-privacy-hint";
import { NearbyRequestDetailSheet } from "./nearby-request-detail-sheet";
import { QuoteComposeSheet } from "./quote-compose-sheet";
import { useBootstrapTechnicianGeo } from "@/features/technician-workspace/hooks/use-bootstrap-technician-geo";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import { useTechnicianZonesQuery } from "@/features/technician-workspace/hooks/use-technician-zones";
import { useNearbyRequestsQuery } from "@/features/technician-workspace/hooks/use-nearby-requests";
import { useGeoPreferencesStore } from "@/features/technician-workspace/store/geo-preferences";
import { canReceiveNearby } from "@/features/technician-workspace/lib/status";
import type { NearbyRequest } from "@/features/technician-workspace/api/parse";

function NearbyRequestsList({
  items,
  onViewDetail,
}: {
  items: NearbyRequest[];
  onViewDetail: (item: NearbyRequest) => void;
}) {
  const t = useTranslations("Technician.nearby");

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.request_id}>
          <Card className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-ink-primary">
                  {t("distance", {
                    km: (item.distance_m / 1000).toFixed(1),
                  })}
                </p>
                <p className="text-[13px] text-muted">
                  {t("eta", { minutes: item.estimated_minutes })}
                </p>
              </div>
              <span className="text-[12px] font-semibold uppercase text-warning">
                {item.urgency}
              </span>
            </div>
            <LocationPrivacyHint obfuscated={item.location.obfuscated !== false} />
            <Button type="button" fullWidth onClick={() => onViewDetail(item)}>
              <Eye className="size-4" aria-hidden />
              {t("viewDetail")}
            </Button>
          </Card>
        </li>
      ))}
    </ul>
  );
}

function NearbySidebarPanel({
  enabled,
  hasPosition,
  zonesMissing,
  geoLoading,
  onLocate,
  onUseZone,
  sort,
  onSortChange,
  listProps,
  nearbyQ,
  profileQ,
  zonesQ,
}: {
  enabled: boolean;
  hasPosition: boolean;
  zonesMissing: boolean;
  geoLoading: boolean;
  onLocate: () => void;
  onUseZone: () => void;
  sort: string;
  onSortChange: (value: string) => void;
  listProps: { items: NearbyRequest[]; onViewDetail: (item: NearbyRequest) => void };
  nearbyQ: ReturnType<typeof useNearbyRequestsQuery>;
  profileQ: ReturnType<typeof useTechnicianProfileQuery>;
  zonesQ: ReturnType<typeof useTechnicianZonesQuery>;
}) {
  const t = useTranslations("Technician.nearby");

  const awaitingPosition =
    enabled && !hasPosition && (zonesQ.isLoading || zonesQ.isFetching);

  return (
    <div className="flex min-h-0 flex-col gap-3 max-lg:w-full lg:max-h-[calc(100dvh-12rem)] lg:w-[22rem] lg:shrink-0 xl:w-96">
      {!enabled && profileQ.data ? (
        <Card className="border-warning/40 bg-warning/5 p-4 text-sm text-ink-primary">
          <p className="font-semibold">{t("notValidatedTitle")}</p>
          <p className="mt-1 text-muted">
            {t("notValidated")}{" "}
            <Link href="/technicien/statut" className="font-semibold text-trust">
              {t("statusLink")}
            </Link>
          </p>
        </Card>
      ) : null}
      {enabled && !hasPosition && zonesMissing ? (
        <Card className="p-4 text-sm text-muted">
          <p>{t("zoneMissing")}</p>
          <ButtonLink href="/technicien/zone" className="mt-3 w-full">
            {t("zoneCta")}
          </ButtonLink>
        </Card>
      ) : null}
      {awaitingPosition ? (
        <Card className="p-4 text-sm text-muted">{t("loadingZonePosition")}</Card>
      ) : null}
      <div className="flex flex-col gap-2 max-lg:w-full sm:flex-row sm:flex-wrap sm:items-center lg:flex-col lg:items-stretch">
        <Button
          type="button"
          variant="secondary"
          loading={geoLoading}
          onClick={onLocate}
          className="max-lg:min-h-11"
        >
          <MapPin className="size-4" aria-hidden />
          {t("locateMe")}
        </Button>
        {enabled && !hasPosition && !zonesMissing ? (
          <Button type="button" variant="ghost" onClick={onUseZone} className="max-lg:min-h-11">
            {t("useZoneCenter")}
          </Button>
        ) : null}
        <div className="max-lg:-mx-1 max-lg:overflow-x-auto max-lg:px-1 max-lg:pb-1">
          <SegmentedControl
            ariaLabel={t("sortLabel")}
            value={sort}
            onChange={onSortChange}
            options={[
              { value: "distance", label: t("sortDistance") },
              { value: "urgency", label: t("sortUrgency") },
              { value: "age", label: t("sortAge") },
            ]}
          />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain max-lg:max-h-none">
        <TechnicianQueryState
          isLoading={nearbyQ.isLoading || profileQ.isLoading}
          isError={nearbyQ.isError}
          errorMessage={
            nearbyQ.error instanceof Error ? nearbyQ.error.message : undefined
          }
          onRetry={() => void nearbyQ.refetch()}
          isEmpty={enabled && hasPosition && Boolean(nearbyQ.data?.length === 0)}
          emptyTitle={t("emptyTitle")}
          emptyDescription={t("emptyBody")}
        >
          <NearbyRequestsList
            items={listProps.items}
            onViewDetail={listProps.onViewDetail}
          />
        </TechnicianQueryState>
      </div>
    </div>
  );
}

/** Hauteur carte mobile : pas de h-full sans hauteur explicite sur le parent. */
const MOBILE_MAP_HEIGHT = "h-[min(50dvh,24rem)] min-h-[17.5rem]";
const MOBILE_MAP_BLEED =
  "w-full max-lg:-mx-[var(--layout-gutter)] max-lg:w-[calc(100%+2*var(--layout-gutter))]";

export function NearbyRequestsScreen() {
  const t = useTranslations("Technician.nearby");
  const profileQ = useTechnicianProfileQuery();
  const zonesQ = useTechnicianZonesQuery(Boolean(profileQ.data));
  const lat = useGeoPreferencesStore((s) => s.latitude);
  const lng = useGeoPreferencesStore((s) => s.longitude);
  const sort = useGeoPreferencesStore((s) => s.sort);
  const setSort = useGeoPreferencesStore((s) => s.setSort);
  const setPosition = useGeoPreferencesStore((s) => s.setPosition);
  const setRadiusKm = useGeoPreferencesStore((s) => s.setRadiusKm);
  const enabled = profileQ.data ? canReceiveNearby(profileQ.data.status) : false;
  const hasPosition = lat !== null && lng !== null;
  const zonesMissing =
    !zonesQ.isLoading &&
    (zonesQ.data?.length === 0 ||
      zonesQ.data?.[0]?.latitude == null ||
      zonesQ.data?.[0]?.longitude == null);
  useBootstrapTechnicianGeo(zonesQ.data);
  const nearbyQ = useNearbyRequestsQuery(enabled);
  const [detailRequest, setDetailRequest] = useState<NearbyRequest | null>(null);
  const [quoteRequestId, setQuoteRequestId] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);

  const applyZoneCenter = () => {
    const primary = zonesQ.data?.[0];
    if (!primary || primary.latitude == null || primary.longitude == null) {
      return;
    }
    setPosition(primary.latitude, primary.longitude);
    if (primary.radius_km && primary.radius_km >= 1) {
      setRadiusKm(Math.min(50, primary.radius_km));
    }
  };

  const locate = () => {
    if (!navigator.geolocation || geoLoading) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition(pos.coords.latitude, pos.coords.longitude);
        setGeoLoading(false);
      },
      () => {
        applyZoneCenter();
        setGeoLoading(false);
      },
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  };

  const items = nearbyQ.data ?? [];
  const listProps = {
    items,
    onViewDetail: (item: NearbyRequest) => setDetailRequest(item),
  };

  const sidebarProps = {
    enabled,
    hasPosition,
    zonesMissing,
    geoLoading,
    onLocate: locate,
    onUseZone: applyZoneCenter,
    sort,
    onSortChange: (v: string) => setSort(v as typeof sort),
    listProps,
    nearbyQ,
    profileQ,
    zonesQ,
  };

  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <div className="lg:hidden">
        <h1 className="text-lg font-bold text-ink-primary">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      </div>
      <Header
        title={t("title")}
        subtitle={t("subtitle")}
        className="max-lg:hidden rounded-[var(--radius-lg)] border border-hairline bg-surface lg:mb-1"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <div
          className={cn(
            "relative flex shrink-0 flex-col",
            MOBILE_MAP_BLEED,
            MOBILE_MAP_HEIGHT,
            "lg:mx-0 lg:h-auto lg:min-h-[calc(100dvh-12rem)] lg:w-auto lg:max-w-none lg:flex-1",
          )}
        >
          {profileQ.data && !enabled ? (
            <Card className="flex h-full min-h-[inherit] flex-col justify-center gap-2 p-5 text-sm max-lg:rounded-none max-lg:border-x-0">
              <p className="font-semibold text-ink-primary">{t("notValidatedTitle")}</p>
              <p className="text-muted">
                {t("notValidated")}{" "}
                <Link href="/technicien/statut" className="font-semibold text-trust">
                  {t("statusLink")}
                </Link>
              </p>
            </Card>
          ) : lat !== null && lng !== null ? (
            <MapPanel
              center={{ latitude: lat, longitude: lng }}
              markers={markersFromNearby(items)}
              interactive
              className={cn(
                "h-full min-h-0 w-full max-lg:rounded-none max-lg:border-x-0",
                "lg:max-h-none lg:rounded-[var(--radius-lg)]",
              )}
            />
          ) : (
            <Card className="flex h-full min-h-[inherit] flex-col items-start justify-center gap-4 p-5 text-sm text-muted max-lg:rounded-none max-lg:border-x-0">
              <p>{zonesMissing ? t("zoneMissing") : t("needLocation")}</p>
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap">
                {!zonesMissing ? (
                  <Button type="button" variant="secondary" onClick={applyZoneCenter}>
                    {t("useZoneCenter")}
                  </Button>
                ) : (
                  <ButtonLink href="/technicien/zone">{t("zoneCta")}</ButtonLink>
                )}
                <Button type="button" variant="ghost" loading={geoLoading} onClick={locate}>
                  <MapPin className="size-4" aria-hidden />
                  {t("locateMe")}
                </Button>
              </div>
            </Card>
          )}
        </div>

        <div className="hidden lg:flex">
          <NearbySidebarPanel {...sidebarProps} />
        </div>
      </div>

      <section
        className="flex flex-col gap-3 lg:hidden"
        aria-label={t("sidebarTitle")}
      >
        <NearbySidebarPanel {...sidebarProps} />
      </section>

      <NearbyRequestDetailSheet
        open={Boolean(detailRequest)}
        requestId={detailRequest?.request_id ?? ""}
        distanceM={detailRequest?.distance_m}
        estimatedMinutes={detailRequest?.estimated_minutes}
        onClose={() => setDetailRequest(null)}
        onQuote={() => {
          if (!detailRequest) return;
          setQuoteRequestId(detailRequest.request_id);
          setDetailRequest(null);
        }}
      />

      <QuoteComposeSheet
        open={Boolean(quoteRequestId)}
        requestId={quoteRequestId ?? ""}
        onClose={() => setQuoteRequestId(null)}
        onSent={() => void nearbyQ.refetch()}
      />
    </div>
  );
}