"use client";

import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { LocateFixed } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ClientQueryState } from "@/features/client-journey/components/client-query-state";
import { TechnicianDirectoryListItem } from "@/features/client-journey/components/technician-directory-list-item";
import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";
import type { PublicTechnicianCard } from "@/features/client-journey/api/parse";
import { cn } from "@/lib/cn";

type DirectoryPage = {
  items: PublicTechnicianCard[];
  has_more?: boolean;
  next_cursor?: string | null;
};

export function TechnicianDirectorySidebar({
  className,
  searchInput,
  onSearchChange,
  searchPending,
  specialtyId,
  onSpecialtyChange,
  geoLoading,
  onLocate,
  geoError,
  items,
  showFarRadiusHint,
  radiusKm,
  directory,
  onItemNavigate,
}: {
  className?: string;
  searchInput: string;
  onSearchChange: (value: string) => void;
  searchPending: boolean;
  specialtyId: string | undefined;
  onSpecialtyChange: (id: string | undefined) => void;
  geoLoading: boolean;
  onLocate: () => void;
  geoError: string | null;
  items: PublicTechnicianCard[];
  showFarRadiusHint?: boolean;
  radiusKm?: number;
  directory: UseInfiniteQueryResult<InfiniteData<DirectoryPage>, Error>;
  onItemNavigate?: () => void;
}) {
  const t = useTranslations("ClientJourney.directory");
  const trimmed = searchInput.trim();
  const showSearchHint = trimmed.length > 0 && trimmed.length < 3;

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col gap-3 rounded-[var(--radius-lg)] border border-hairline bg-surface/95 p-4 shadow-[var(--shadow-1)] backdrop-blur-sm",
        className,
      )}
      role="region"
      aria-label={t("sidebarTitle")}
    >
      <Input
        id="technician-directory-search"
        label={t("searchLabel")}
        type="search"
        autoComplete="off"
        placeholder={t("searchPlaceholder")}
        value={searchInput}
        onChange={(e) => onSearchChange(e.target.value)}
        hint={showSearchHint ? t("searchMinHint") : undefined}
        aria-busy={searchPending || directory.isFetching}
      />
      <select
        className="h-field w-full rounded-button border border-hairline bg-surface px-3 text-sm"
        value={specialtyId ?? ""}
        onChange={(e) => onSpecialtyChange(e.target.value || undefined)}
        aria-label={t("filterSpecialty")}
      >
        <option value="">{t("allSpecialties")}</option>
        {PILOT_SPECIALTIES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
      <Button
        type="button"
        variant="secondary"
        fullWidth
        loading={geoLoading}
        className="gap-2"
        onClick={onLocate}
      >
        <LocateFixed className="size-4" aria-hidden />
        {t("sortByDistance")}
      </Button>
      {geoError ? (
        <p className="text-sm text-error" role="alert">
          {geoError}
        </p>
      ) : null}
      {showFarRadiusHint && radiusKm != null ? (
        <p className="text-sm text-muted" role="status">
          {t("farRadiusHint", { km: radiusKm })}
        </p>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
        <ClientQueryState
          isLoading={directory.isLoading}
          isError={directory.isError}
          isEmpty={!items.length}
          emptyTitle={t("empty")}
          onRetry={() => void directory.refetch()}
        >
          <ul className="scrollbar-integrated flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain pr-0.5">
            {items.map((tech) => (
              <li key={tech.user_id}>
                <TechnicianDirectoryListItem tech={tech} onNavigate={onItemNavigate} />
              </li>
            ))}
          </ul>
        </ClientQueryState>
        {directory.hasNextPage ? (
          <Button
            type="button"
            variant="secondary"
            fullWidth
            className="shrink-0"
            loading={directory.isFetchingNextPage}
            onClick={() => void directory.fetchNextPage()}
          >
            {t("loadMore")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}