"use client";

import { useTranslations } from "next-intl";
import { Select, type SelectOption } from "@/components/ui/select";
import { useHybridBackendSearch } from "@/lib/hooks/use-hybrid-backend-search";
import { useReferentialCitiesQuery } from "@/features/geo/hooks/use-referential-cities-query";
import { cn } from "@/lib/cn";
import {
  type FieldSize,
} from "@/components/ui/field-sizes";

type CityComboboxProps = {
  id?: string;
  label: string;
  value: string;
  onValueChange: (cityId: string) => void;
  /** Libellé choisi (utile pour quartiers Cameroun quand l’id vient de l’API). */
  onCityPicked?: (city: { id: string; name: string }) => void;
  error?: string;
  fieldSize?: FieldSize;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  /** API publique ou admin (déclaration invitée sans auth). */
  source?: "referential" | "admin";
  allowNone?: boolean;
  noneLabel?: string;
};

export function CityCombobox({
  id,
  label,
  value,
  onValueChange,
  onCityPicked,
  error,
  fieldSize,
  disabled,
  className,
  placeholder,
  source = "referential",
  allowNone,
  noneLabel,
}: CityComboboxProps) {
  const t = useTranslations("Common.combobox");
  const {
    inputSearch,
    setInputSearch,
    backendSearchParam,
    localFilterQuery,
    showMinCharsHint,
  } = useHybridBackendSearch();

  const citiesQ = useReferentialCitiesQuery({
    backendSearchParam,
    localFilterQuery,
    source,
  });

  const options: SelectOption[] = citiesQ.items.map((row) => ({
    value: row.value,
    label: row.label,
  }));

  const selectedLabel = citiesQ.data?.find((c) => c.id === value)?.name;

  return (
    <div className={cn("space-y-1", className)}>
      <Select
        id={id}
        label={label}
        error={error}
        fieldSize={fieldSize}
        disabled={disabled || citiesQ.isLoading}
        value={value}
        onValueChange={(cityId) => {
          onValueChange(cityId);
          if (!cityId) {
            onCityPicked?.({ id: "", name: "" });
            return;
          }
          const fromPage = citiesQ.data?.find((c) => c.id === cityId);
          const fromItems = citiesQ.items.find((row) => row.value === cityId);
          const name = fromPage?.name ?? fromItems?.label;
          if (name) {
            onCityPicked?.({ id: cityId, name });
          }
        }}
        options={options}
        placeholder={placeholder}
        allowNone={allowNone}
        noneLabel={noneLabel}
        unknownLabel={selectedLabel && !options.some((o) => o.value === value) ? selectedLabel : undefined}
        onSearchChange={setInputSearch}
        searchValue={inputSearch}
        isLoading={citiesQ.isFetching}
        loadingText={t("loading")}
      />
      {showMinCharsHint ? (
        <p className="text-xs text-muted">{t("minCharsHint", { count: 2 })}</p>
      ) : null}
    </div>
  );
}