"use client";

import { useTranslations } from "next-intl";
import { MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  clampServiceZoneRadiusKm,
  parseCoordinateInput,
  SERVICE_ZONE_RADIUS_KM_MAX,
  SERVICE_ZONE_RADIUS_KM_MIN,
} from "@/features/technician-workspace/lib/service-zone";

export type ServiceZoneFieldValues = {
  latitude: number;
  longitude: number;
  radiusKm: number;
};

type ServiceZoneFieldsProps = {
  values: ServiceZoneFieldValues;
  editable: boolean;
  geoLoading?: boolean;
  onChange: (patch: Partial<ServiceZoneFieldValues>) => void;
  onLocate?: () => void;
};

/** Saisie centre + rayon avec textes d’aide (zone candidature et espace technicien). */
export function ServiceZoneFields({
  values,
  editable,
  geoLoading = false,
  onChange,
  onLocate,
}: ServiceZoneFieldsProps) {
  const t = useTranslations("Technician.zone");

  return (
    <div className="flex flex-col gap-4">
      <Card className="border-brand-tint/60 bg-brand-tint/10 p-4 text-sm text-ink-primary">
        <p className="font-semibold">{t("helpTitle")}</p>
        <p className="mt-1 text-muted">{t("helpLead")}</p>
        <ul className="mt-2 list-inside list-disc space-y-1 text-[13px] text-muted">
          <li>{t("helpPointMap")}</li>
          <li>{t("helpPointGps")}</li>
          <li>
            {t("helpPointRadius", {
              min: SERVICE_ZONE_RADIUS_KM_MIN,
              max: SERVICE_ZONE_RADIUS_KM_MAX,
            })}
          </li>
        </ul>
      </Card>

      {onLocate && editable ? (
        <Button
          type="button"
          variant="secondary"
          className="gap-2"
          loading={geoLoading}
          onClick={onLocate}
        >
          <MapPin className="size-4" aria-hidden />
          {t("useMyLocation")}
        </Button>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          label={t("latitude")}
          name="zone-latitude"
          inputMode="decimal"
          autoComplete="off"
          disabled={!editable}
          hint={t("latitudeHint")}
          value={String(values.latitude)}
          onChange={(e) => {
            const n = parseCoordinateInput(e.target.value);
            if (n !== null) onChange({ latitude: n });
          }}
        />
        <Input
          label={t("longitude")}
          name="zone-longitude"
          inputMode="decimal"
          autoComplete="off"
          disabled={!editable}
          hint={t("longitudeHint")}
          value={String(values.longitude)}
          onChange={(e) => {
            const n = parseCoordinateInput(e.target.value);
            if (n !== null) onChange({ longitude: n });
          }}
        />
      </div>

      <Input
        label={t("radius")}
        name="zone-radius"
        type="number"
        inputMode="numeric"
        min={SERVICE_ZONE_RADIUS_KM_MIN}
        max={SERVICE_ZONE_RADIUS_KM_MAX}
        step={1}
        disabled={!editable}
        hint={t("radiusHint", {
          min: SERVICE_ZONE_RADIUS_KM_MIN,
          max: SERVICE_ZONE_RADIUS_KM_MAX,
        })}
        value={String(values.radiusKm)}
        onChange={(e) => {
          const n = parseCoordinateInput(e.target.value);
          if (n !== null) onChange({ radiusKm: clampServiceZoneRadiusKm(n) });
        }}
        onBlur={(e) => {
          const n = parseCoordinateInput(e.target.value);
          onChange({ radiusKm: clampServiceZoneRadiusKm(n ?? values.radiusKm) });
        }}
      />
    </div>
  );
}