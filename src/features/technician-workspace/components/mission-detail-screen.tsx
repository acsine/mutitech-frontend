"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ExternalLink, Navigation, Phone } from "lucide-react";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { LocationPrivacyHint } from "./location-privacy-hint";
import { TechnicianQueryState } from "./technician-query-state";
import { useRequestDetailQuery } from "@/features/technician-workspace/hooks/use-request-detail";
import { useMissionTransitionMutation } from "@/features/technician-workspace/hooks/use-missions";
import { useFileUpload } from "@/features/technician-workspace/hooks/use-file-upload";
import type { components } from "@/lib/api/schema";

type MissionResponse = components["schemas"]["MissionResponse"];

const transitions: Record<string, string[]> = {
  accepted: ["en_route"],
  en_route: ["in_progress"],
  in_progress: ["completed"],
};

export function MissionDetailScreen({ mission }: { mission: MissionResponse }) {
  const t = useTranslations("Technician.missionDetail");
  const detailQ = useRequestDetailQuery(mission.request_id, true);
  const transition = useMissionTransitionMutation();
  const photoUpload = useFileUpload("other", `mission-${mission.id}-photos`);
  const [photoIds, setPhotoIds] = useState<string[]>([]);

  const links = mission.route_links ?? {};
  const location = detailQ.data?.location;
  const obfuscated = location?.obfuscated !== false;
  const nextStatuses = transitions[mission.status] ?? [];

  const onTransition = async (target: string) => {
    await transition.mutateAsync({
      missionId: mission.id,
      payload: {
        target_status: target,
        photo_file_ids: photoIds.length ? photoIds : undefined,
      },
    });
  };

  const onPhoto = async (file: File) => {
    const id = await photoUpload.uploadFile(file);
    setPhotoIds((prev) => [...prev, id]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Header
        title={t("title")}
        subtitle={mission.status}
        back={
          <Link
            href="/technicien/missions"
            className="text-sm font-semibold text-trust"
          >
            {t("back")}
          </Link>
        }
      />
      <Tag tone="brand">{mission.status}</Tag>
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_minmax(17rem,20rem)] lg:items-start lg:gap-6">
        <div className="flex min-w-0 flex-col gap-4">
          <TechnicianQueryState
            isLoading={detailQ.isLoading}
            isError={detailQ.isError}
            errorMessage={
              detailQ.error instanceof Error ? detailQ.error.message : undefined
            }
            onRetry={() => void detailQ.refetch()}
          >
            {detailQ.data ? (
              <Card className="flex flex-col gap-3 p-4 lg:p-5">
                <p className="text-sm text-ink-primary lg:text-base">
                  {detailQ.data.description}
                </p>
              </Card>
            ) : null}
          </TechnicianQueryState>

          <Card className="flex flex-col gap-3 p-4 lg:p-5">
            <p className="text-[13px] font-semibold">{t("photos")}</p>
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void onPhoto(file);
              }}
            />
            {photoUpload.isUploading ? (
              <p className="text-[12px] text-muted" aria-live="polite">
                {t("uploading", {
                  percent: Math.round(photoUpload.progress * 100),
                })}
              </p>
            ) : null}
            {photoIds.length ? (
              <p className="text-sm text-muted">
                {t("photoCount", { count: photoIds.length })}
              </p>
            ) : null}
          </Card>

          <div className="flex flex-col gap-2 lg:max-w-md">
            {nextStatuses.map((status) => (
              <Button
                key={status}
                type="button"
                fullWidth
                loading={transition.isPending}
                onClick={() => void onTransition(status)}
              >
                {t(`transition.${status}`)}
              </Button>
            ))}
          </div>
        </div>

        <aside className="flex flex-col gap-3 lg:sticky lg:top-24">
          <TechnicianQueryState
            isLoading={detailQ.isLoading}
            isError={detailQ.isError}
            errorMessage={
              detailQ.error instanceof Error ? detailQ.error.message : undefined
            }
            onRetry={() => void detailQ.refetch()}
          >
            {detailQ.data ? (
              <Card className="flex flex-col gap-3 p-4 lg:p-5">
                <p className="text-sm font-semibold text-ink-primary">{t("locationTitle")}</p>
                <LocationPrivacyHint obfuscated={obfuscated} />
                {location && !obfuscated ? (
                  <p className="text-[13px] text-muted">
                    {t("coords", {
                      lat: location.latitude.toFixed(4),
                      lng: location.longitude.toFixed(4),
                    })}
                  </p>
                ) : null}
                {detailQ.data.phone && !obfuscated ? (
                  <a
                    href={`tel:${detailQ.data.phone}`}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-trust"
                  >
                    <Phone className="size-4" aria-hidden />
                    {detailQ.data.phone}
                  </a>
                ) : obfuscated ? (
                  <p className="text-sm text-muted">{t("phoneHidden")}</p>
                ) : null}
                {!obfuscated && links.google_maps ? (
                  <div className="flex flex-col gap-2">
                    <a
                      href={links.google_maps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-md border border-hairline px-3 text-sm font-semibold"
                    >
                      <Navigation className="size-4" aria-hidden />
                      Google Maps
                      <ExternalLink className="size-3" aria-hidden />
                    </a>
                    {links.waze ? (
                      <a
                        href={links.waze}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-hairline px-3 text-sm font-semibold"
                      >
                        <Navigation className="size-4" aria-hidden />
                        Waze
                        <ExternalLink className="size-3" aria-hidden />
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </Card>
            ) : null}
          </TechnicianQueryState>
        </aside>
      </div>
    </div>
  );
}
