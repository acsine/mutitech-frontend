"use client";

import { useMemo, useState } from "react";
import { Link } from "@/navigation";
import { useTranslations } from "next-intl";
import { Eye, MapPin } from "lucide-react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TechnicianQueryState } from "./technician-query-state";
import { MapPanel, markersFromNearby } from "./map-panel";
import { LocationPrivacyHint } from "./location-privacy-hint";
import { NearbyRequestDetailSheet } from "./nearby-request-detail-sheet";
import { useRouter } from "@/navigation";
import { useBootstrapTechnicianGeo } from "@/features/technician-workspace/hooks/use-bootstrap-technician-geo";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import { useTechnicianZonesQuery } from "@/features/technician-workspace/hooks/use-technician-zones";
import { useNearbyRequestsQuery } from "@/features/technician-workspace/hooks/use-nearby-requests";
import {
  DISTANCE_FILTER_OPTIONS,
  useGeoPreferencesStore,
  type NearbySortKey,
} from "@/features/technician-workspace/store/geo-preferences";
import { sortNearbyRequests } from "@/features/technician-workspace/lib/nearby-sort";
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
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink-primary">
                  {item.distance_m > 0
                    ? t("distance", {
                        km: (item.distance_m / 1000).toFixed(1),
                      })
                    : t("distanceUnknown")}
                </p>
                <p className="text-[13px] text-muted">
                  {item.distance_m > 0
                    ? t("eta", { minutes: item.estimated_minutes })
                    : "—"}
                </p>
                {item.description ? (
                  <p className="mt-2 line-clamp-2 break-all text-sm leading-snug text-ink-primary">
                    {item.description}
                  </p>
                ) : null}
              </div>
              <span className="shrink-0 text-[12px] font-semibold uppercase text-warning">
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

export function NearbyRequestsScreen() {
  const t = useTranslations("Technician.nearby");
  const profileQ = useTechnicianProfileQuery();
  const zonesQ = useTechnicianZonesQuery(Boolean(profileQ.data));
  const lat = useGeoPreferencesStore((s) => s.latitude);
  const lng = useGeoPreferencesStore((s) => s.longitude);
  const sort = useGeoPreferencesStore((s) => s.sort);
  const setSort = useGeoPreferencesStore((s) => s.setSort);
  const setPosition = useGeoPreferencesStore((s) => s.setPosition);
  const distanceFilterKm = useGeoPreferencesStore((s) => s.distanceFilterKm);
  const setDistanceFilterKm = useGeoPreferencesStore((s) => s.setDistanceFilterKm);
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
  const router = useRouter();
  const [geoLoading, setGeoLoading] = useState(false);

  const applyZoneCenter = () => {
    const primary = zonesQ.data?.[0];
    if (!primary || primary.latitude == null || primary.longitude == null) {
      return;
    }
    setPosition(primary.latitude, primary.longitude);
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

  const sortedItems = useMemo(() => {
    const raw = nearbyQ.data ?? [];
    return sortNearbyRequests(raw, sort);
  }, [nearbyQ.data, sort]);

  const awaitingPosition =
    enabled && !hasPosition && (zonesQ.isLoading || zonesQ.isFetching);

  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <Card className="shrink-0 space-y-4 rounded-[var(--radius-lg)] border border-hairline bg-surface p-4 lg:p-5">
        <div>
          <h1 className="text-lg font-bold text-ink-primary lg:text-xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
        </div>

        {!enabled && profileQ.data ? (
          <div className="rounded-[var(--radius-md)] border border-warning/40 bg-warning/5 p-4 text-sm text-ink-primary">
            <p className="font-semibold">{t("notValidatedTitle")}</p>
            <p className="mt-1 text-muted">
              {t("notValidated")}{" "}
              <Link href="/technicien/statut" className="font-semibold text-trust">
                {t("statusLink")}
              </Link>
            </p>
          </div>
        ) : null}

        {enabled && !hasPosition && zonesMissing ? (
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
            <p className="min-w-0 flex-1">{t("zoneMissing")}</p>
            <ButtonLink href="/technicien/zone" className="shrink-0">
              {t("zoneCta")}
            </ButtonLink>
          </div>
        ) : null}

        {awaitingPosition ? (
          <p className="text-sm text-muted">{t("loadingZonePosition")}</p>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Button
            type="button"
            variant="secondary"
            loading={geoLoading}
            onClick={locate}
            className="sm:w-auto"
          >
            <MapPin className="size-4" aria-hidden />
            {t("locateMe")}
          </Button>
          {enabled && !hasPosition && !zonesMissing ? (
            <Button type="button" variant="ghost" onClick={applyZoneCenter}>
              {t("useZoneCenter")}
            </Button>
          ) : null}
          <div className="min-w-0 flex-1 sm:min-w-[16rem]">
            <SegmentedControl<NearbySortKey>
              ariaLabel={t("sortLabel")}
              value={sort}
              onChange={setSort}
              options={[
                { value: "distance", label: t("sortDistance") },
                { value: "urgency", label: t("sortUrgency") },
                { value: "age", label: t("sortAge") },
              ]}
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">
            {t("distanceFilterLabel")}
          </p>
          <div className="flex flex-wrap gap-2">
            {DISTANCE_FILTER_OPTIONS.map((km) => {
              const active = distanceFilterKm === km;
              const label =
                km === null ? t("distanceFilterAll") : t("distanceFilterKm", { km });
              return (
                <button
                  key={km ?? "all"}
                  type="button"
                  onClick={() => setDistanceFilterKm(km)}
                  className={cn(
                    "min-h-9 rounded-full border px-3 text-sm font-medium transition-colors",
                    active
                      ? "border-brand-strong bg-brand-surface text-brand-strong"
                      : "border-hairline bg-canvas text-ink-secondary",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          {!hasPosition && distanceFilterKm !== null ? (
            <p className="text-xs text-muted">{t("distanceFilterNeedsPosition")}</p>
          ) : null}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-stretch xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div
          className={cn(
            "relative min-h-[min(50dvh,22rem)] w-full sm:min-h-[24rem]",
            "h-[min(55dvh,26rem)] lg:h-[min(72vh,40rem)] lg:min-h-[30rem]",
            "max-lg:-mx-[var(--layout-gutter)] max-lg:w-[calc(100%+2*var(--layout-gutter))]",
          )}
        >
          {profileQ.data && !enabled ? null : lat !== null && lng !== null ? (
            <MapPanel
              center={{ latitude: lat, longitude: lng }}
              markers={markersFromNearby(sortedItems)}
              interactive
              className={cn(
                "size-full min-h-[inherit]",
                "max-lg:rounded-none max-lg:border-x-0",
                "lg:rounded-[var(--radius-lg)]",
              )}
            />
          ) : (
            <Card className="flex h-full min-h-[inherit] flex-col items-start justify-center gap-4 p-5 text-sm text-muted max-lg:rounded-none max-lg:border-x-0 lg:rounded-[var(--radius-lg)]">
              <p>{zonesMissing ? t("zoneMissing") : t("needLocation")}</p>
              <div className="flex w-full flex-col gap-2 sm:flex-row sm:flex-wrap">
                {!zonesMissing ? (
                  <Button type="button" variant="secondary" onClick={applyZoneCenter}>
                    {t("useZoneCenter")}
                  </Button>
                ) : (
                  <ButtonLink href="/technicien/zone">{t("zoneCta")}</ButtonLink>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  loading={geoLoading}
                  onClick={locate}
                >
                  <MapPin className="size-4" aria-hidden />
                  {t("locateMe")}
                </Button>
              </div>
            </Card>
          )}
        </div>

        <aside
          className="flex min-h-0 w-full flex-col gap-2"
          aria-label={t("sidebarTitle")}
        >
          <h2 className="text-sm font-semibold text-ink-primary">
            {t("sidebarTitle")}
          </h2>
          <div
            className={cn(
              "scrollbar-subtle min-h-[12rem] flex-1 overflow-y-auto overscroll-contain pr-0.5",
              "max-h-none lg:max-h-[min(72vh,40rem)] lg:min-h-[30rem]",
            )}
          >
            <TechnicianQueryState
              isLoading={nearbyQ.isLoading || profileQ.isLoading}
              isError={nearbyQ.isError}
              errorMessage={
                nearbyQ.error instanceof Error ? nearbyQ.error.message : undefined
              }
              onRetry={() => nearbyQ.refetch()}
              isEmpty={enabled && sortedItems.length === 0 && !nearbyQ.isLoading}
              emptyTitle={t("emptyTitle")}
              emptyDescription={t("emptyBody")}
            >
              <NearbyRequestsList
                items={sortedItems}
                onViewDetail={(item) => setDetailRequest(item)}
              />
            </TechnicianQueryState>
          </div>
        </aside>
      </div>

      <NearbyRequestDetailSheet
        open={Boolean(detailRequest)}
        requestId={detailRequest?.request_id ?? ""}
        distanceM={detailRequest?.distance_m}
        estimatedMinutes={detailRequest?.estimated_minutes}
        onClose={() => setDetailRequest(null)}
        onQuote={() => {
          if (!detailRequest) return;
          const id = detailRequest.request_id;
          setDetailRequest(null);
          router.push(`/technicien/demandes-proches/${id}/devis`);
        }}
      />
    </div>
  );
}
