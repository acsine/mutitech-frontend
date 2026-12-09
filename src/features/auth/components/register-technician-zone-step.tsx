"use client";

import { useWatch, type Control, type FieldErrors } from "react-hook-form";
import { useTranslations } from "next-intl";
import { MapPanel } from "@/features/technician-workspace/components/map-panel";
import { ServiceZoneFields } from "@/features/technician-workspace/components/service-zone-fields";
import { Card } from "@/components/ui/card";
import type { RegisterTechnicianValues } from "@/features/auth/schemas/auth";
import { clampServiceZoneRadiusKm } from "@/features/technician-workspace/lib/service-zone";
import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";
import { useState } from "react";

type Props = {
  control: Control<RegisterTechnicianValues>;
  errors: FieldErrors<RegisterTechnicianValues>;
  setValue: (
    name: keyof RegisterTechnicianValues,
    value: number,
  ) => void;
  cityId: string;
};

export function RegisterTechnicianZoneStep({ control, errors, setValue, cityId }: Props) {
  const t = useTranslations("Auth");
  const [geoLoading, setGeoLoading] = useState(false);
  const latitude = useWatch({ control, name: "latitude" });
  const longitude = useWatch({ control, name: "longitude" });
  const radiusKm = useWatch({ control, name: "radiusKm" });

  const cityRef = CAMEROON_CITIES.find((c) => c.id === cityId);
  const lat = latitude ?? cityRef?.latitude ?? 4.0511;
  const lng = longitude ?? cityRef?.longitude ?? 9.7679;
  const radius = clampServiceZoneRadiusKm(radiusKm ?? 10);

  const patch = (patch: Partial<{ latitude: number; longitude: number; radiusKm: number }>) => {
    if (patch.latitude !== undefined) setValue("latitude", patch.latitude);
    if (patch.longitude !== undefined) setValue("longitude", patch.longitude);
    if (patch.radiusKm !== undefined) setValue("radiusKm", patch.radiusKm);
  };

  return (
    <div className="space-y-4">
      <Card className="border-brand-tint/50 bg-brand-surface/40 p-4 text-sm text-ink-secondary">
        <p>{t("registerZoneHint")}</p>
      </Card>
      <div className="h-[min(38dvh,18rem)] min-h-[14rem] w-full overflow-hidden rounded-[var(--radius-lg)] border border-hairline">
        <MapPanel
          center={{ latitude: lat, longitude: lng }}
          interactive
          onCenterChange={(la, lo) => patch({ latitude: la, longitude: lo })}
          className="h-full min-h-0 w-full"
        />
      </div>
      <ServiceZoneFields
        values={{ latitude: lat, longitude: lng, radiusKm: radius }}
        editable
        geoLoading={geoLoading}
        onChange={patch}
        onLocate={() => {
          if (!navigator.geolocation || geoLoading) return;
          setGeoLoading(true);
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              patch({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
              });
              setGeoLoading(false);
            },
            () => setGeoLoading(false),
            { enableHighAccuracy: false, timeout: 12_000 },
          );
        }}
      />
      {errors.radiusKm ? (
        <p className="text-[0.75rem] text-error">{errors.radiusKm.message}</p>
      ) : null}
    </div>
  );
}