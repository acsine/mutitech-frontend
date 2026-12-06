"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPanel } from "./map-panel";
import { ServiceZoneFields } from "./service-zone-fields";
import { useCandidatureDraftStore } from "@/features/technician-workspace/store/candidature-draft";
import { useGeoPreferencesStore } from "@/features/technician-workspace/store/geo-preferences";
import { useSaveZonesMutation } from "@/features/technician-workspace/hooks/use-candidature-mutations";
import { useTechnicianProfileQuery } from "@/features/technician-workspace/hooks/use-technician-profile";
import { useTechnicianZonesQuery } from "@/features/technician-workspace/hooks/use-technician-zones";
import { canEditServiceZone } from "@/features/technician-workspace/lib/status";
import { clampServiceZoneRadiusKm } from "@/features/technician-workspace/lib/service-zone";
import { cn } from "@/lib/cn";
import Link from "next/link";

const MAP_MOBILE_HEIGHT = "h-[min(46dvh,22rem)] min-h-[16rem]";

export function ZoneScreen() {
  const t = useTranslations("Technician.zone");
  const draft = useCandidatureDraftStore();
  const geo = useGeoPreferencesStore();
  const profileQ = useTechnicianProfileQuery();
  const zonesQ = useTechnicianZonesQuery(Boolean(profileQ.data));
  const saveZones = useSaveZonesMutation();
  const hydratedFromApi = useRef(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const editable = profileQ.data ? canEditServiceZone(profileQ.data.status) : false;

  useEffect(() => {
    if (hydratedFromApi.current || !zonesQ.data?.length) return;
    const primary = zonesQ.data[0];
    if (primary?.latitude == null || primary?.longitude == null) return;
    hydratedFromApi.current = true;
    const radiusKm = clampServiceZoneRadiusKm(primary.radius_km ?? 10);
    draft.patchZone({
      latitude: primary.latitude,
      longitude: primary.longitude,
      radiusKm,
    });
    geo.setPosition(primary.latitude, primary.longitude);
    geo.setRadiusKm(radiusKm);
  }, [zonesQ.data, draft, geo]);

  const lat = draft.zone.latitude ?? geo.latitude ?? 3.87;
  const lng = draft.zone.longitude ?? geo.longitude ?? 11.52;
  const radius = clampServiceZoneRadiusKm(draft.zone.radiusKm ?? geo.radiusKm ?? 10);

  const patchZone = (patch: Partial<{ latitude: number; longitude: number; radiusKm: number }>) => {
    draft.patchZone(patch);
    if (patch.latitude !== undefined && patch.longitude !== undefined) {
      geo.setPosition(patch.latitude, patch.longitude);
    }
    if (patch.radiusKm !== undefined) {
      geo.setRadiusKm(patch.radiusKm);
    }
  };

  const locate = () => {
    if (!navigator.geolocation || geoLoading || !editable) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        patchZone({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        setGeoLoading(false);
      },
      () => setGeoLoading(false),
      { enableHighAccuracy: false, timeout: 12_000 },
    );
  };

  const save = async () => {
    setSaveError(null);
    try {
      await saveZones.mutateAsync({
        latitude: lat,
        longitude: lng,
        radiusKm: radius,
      });
      draft.touchSaved();
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : t("saveError"));
    }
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
        className="max-lg:hidden rounded-[var(--radius-lg)] border border-hairline bg-surface"
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <div
          className={cn(
            "relative w-full shrink-0",
            MAP_MOBILE_HEIGHT,
            "max-lg:-mx-[var(--layout-gutter)] max-lg:w-[calc(100%+2*var(--layout-gutter))]",
            "lg:min-h-[calc(100dvh-14rem)] lg:flex-1",
          )}
        >
          <MapPanel
            center={{ latitude: lat, longitude: lng }}
            interactive={editable}
            onCenterChange={
              editable ? (la, lo) => patchZone({ latitude: la, longitude: lo }) : undefined
            }
            className={cn(
              "h-full min-h-0 w-full max-lg:rounded-none max-lg:border-x-0",
              "lg:rounded-[var(--radius-lg)]",
            )}
          />
        </div>
        <div className="flex flex-col gap-4 lg:w-[22rem] lg:shrink-0 xl:w-96">
          {!editable && profileQ.data ? (
            <Card className="p-4 text-sm text-muted">{t("readOnly")}</Card>
          ) : null}
          <ServiceZoneFields
            values={{ latitude: lat, longitude: lng, radiusKm: radius }}
            editable={editable}
            geoLoading={geoLoading}
            onChange={patchZone}
            onLocate={locate}
          />
          {saveError ? (
            <p className="text-[13px] text-error" role="alert">
              {saveError}
            </p>
          ) : null}
          {editable ? (
            <Button type="button" loading={saveZones.isPending} onClick={() => void save()}>
              {t("save")}
            </Button>
          ) : (
            <Link href="/technicien/statut" className="text-center text-sm text-trust">
              {t("statusLink")}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}