"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { MapPin, ShieldCheck, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Tag } from "@/components/ui/tag";
import type { PublicTechnicianCard } from "@/features/client-journey/api/parse";

function trustTone(level: string | undefined): "trust" | "success" | "brand" {
  if (level === "elevated") return "success";
  if (level === "standard") return "trust";
  return "brand";
}

export function TechnicianDirectoryListItem({
  tech,
  onNavigate,
}: {
  tech: PublicTechnicianCard;
  onNavigate?: () => void;
}) {
  const t = useTranslations("ClientJourney.directory");

  return (
    <Link href={`/techniciens/${tech.user_id}`} onClick={onNavigate}>
      <Card className="flex gap-3 p-3 transition-shadow hover:shadow-[var(--shadow-1)]">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-[var(--radius-md)] bg-brand-surface">
          {tech.photo_url ? (
            <Image src={tech.photo_url} alt="" fill sizes="56px" className="object-cover" />
          ) : (
            <span className="flex size-full items-center justify-center text-lg font-bold text-brand-strong">
              {tech.display_name.slice(0, 1)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-semibold text-ink-primary">{tech.display_name}</p>
          {tech.bio ? <p className="line-clamp-2 text-xs text-muted">{tech.bio}</p> : null}
          <p className="inline-flex items-center gap-1 text-xs text-trust">
            <ShieldCheck className="size-3.5" aria-hidden />
            {t("verified")}
          </p>
          <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-0.5">
              <Star className="size-3.5 text-warning" aria-hidden />
              {t("rating", { value: tech.average_rating.toFixed(1) })}
            </span>
            {tech.distance_km != null ? (
              <span className="inline-flex items-center gap-0.5">
                <MapPin className="size-3.5" aria-hidden />
                {t("distanceKm", { km: tech.distance_km.toFixed(1) })}
              </span>
            ) : null}
          </p>
          {tech.trust_level === "elevated" ||
          tech.trust_level === "standard" ||
          tech.trust_level === "emerging" ? (
            <Tag tone={trustTone(tech.trust_level)} className="text-[11px]">
              {t(`trust.${tech.trust_level}`)}
            </Tag>
          ) : null}
        </div>
      </Card>
    </Link>
  );
}