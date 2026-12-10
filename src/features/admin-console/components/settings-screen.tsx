"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useSessionStore } from "@/features/auth/store/session";
import { clientEnv } from "@/lib/env";
import {
  useCitiesQuery,
  useDistrictsQuery,
  usePlatformSettingsCatalogQuery,
  useReferentialMutations,
  useSpecialtiesQuery,
} from "@/features/admin-console/hooks/use-admin-referential";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

type SettingsTab = "referential" | "payments" | "business";

export function SettingsScreen() {
  const t = useTranslations("Admin.settings");
  const role = useSessionStore((s) => s.user?.role);
  const canEdit = role === "admin_principal";
  const [tab, setTab] = useState<SettingsTab>("referential");

  const specialties = useSpecialtiesQuery();
  const cities = useCitiesQuery();
  const catalog = usePlatformSettingsCatalogQuery();
  const mutations = useReferentialMutations();

  const [cityId, setCityId] = useState("");
  const districts = useDistrictsQuery(cityId || undefined);

  const [specialtyCode, setSpecialtyCode] = useState("");
  const [specialtyLabel, setSpecialtyLabel] = useState("");
  const [cityName, setCityName] = useState("");
  const [districtName, setDistrictName] = useState("");

  const byKey = useMemo(() => {
    const map = new Map<string, Record<string, unknown>>();
    for (const row of catalog.data ?? []) {
      map.set(row.key, row.value);
    }
    return map;
  }, [catalog.data]);

  const [commissionBps, setCommissionBps] = useState("1000");
  const [largeWorkXaf, setLargeWorkXaf] = useState("500000");
  const [attributionRule, setAttributionRule] = useState("first_accept");
  const [disputeHours, setDisputeHours] = useState("72");
  const [nearbyTiers, setNearbyTiers] = useState("5, 10, 25");

  useEffect(() => {
    const bps = byKey.get("commission_bps")?.bps;
    if (typeof bps === "number") setCommissionBps(String(bps));
    const xaf = byKey.get("large_work_threshold_xaf")?.xaf;
    if (typeof xaf === "number") setLargeWorkXaf(String(xaf));
    const rule = byKey.get("attribution_rule")?.rule;
    if (typeof rule === "string") setAttributionRule(rule);
    const hours = byKey.get("dispute_window_hours")?.hours;
    if (typeof hours === "number") setDisputeHours(String(hours));
    const tiers = byKey.get("nearby_radius_km_tiers")?.tiers_km;
    if (Array.isArray(tiers)) setNearbyTiers(tiers.map(String).join(", "));
  }, [byKey]);

  const commissionPercent = (Number(commissionBps) / 100).toFixed(1);

  const settingsSaving = mutations.upsertSetting.isPending;

  const savePaymentSettings = async () => {
    await Promise.all([
      mutations.upsertSetting.mutateAsync({
        key: "commission_bps",
        value: { bps: Number(commissionBps) },
        description: t("commissionDesc"),
      }),
      mutations.upsertSetting.mutateAsync({
        key: "large_work_threshold_xaf",
        value: { xaf: Number(largeWorkXaf) },
        description: t("largeWorkDesc"),
      }),
    ]);
  };

  const saveBusinessSettings = async () => {
    const tiers = nearbyTiers
      .split(",")
      .map((s) => Number.parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n));
    await Promise.all([
      mutations.upsertSetting.mutateAsync({
        key: "attribution_rule",
        value: { rule: attributionRule },
        description: t("attributionDesc"),
      }),
      mutations.upsertSetting.mutateAsync({
        key: "dispute_window_hours",
        value: { hours: Number(disputeHours) },
        description: t("disputeDesc"),
      }),
      mutations.upsertSetting.mutateAsync({
        key: "nearby_radius_km_tiers",
        value: { tiers_km: tiers },
        description: t("nearbyDesc"),
      }),
    ]);
  };

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        <div role="tablist" className="flex flex-wrap gap-2">
          {(
            [
              ["referential", t("tabReferential")],
              ["payments", t("tabPayments")],
              ["business", t("tabBusiness")],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`min-h-11 rounded-[var(--radius-md)] px-4 text-sm font-semibold ${
                tab === id
                  ? "bg-brand-strong text-white"
                  : "border border-hairline bg-surface text-ink-secondary"
              }`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "referential" ? (
          <>
            <Card className="space-y-3 p-4">
              <h2 className="font-semibold">{t("specialties")}</h2>
              <AdminQueryState
                isLoading={specialties.isLoading}
                isFetching={specialties.isFetching}
                isError={specialties.isError}
                onRetry={() => specialties.refetch()}
              >
                <ul className="space-y-1 text-sm">
                  {specialties.data?.map((s) => (
                    <li key={s.id}>
                      {s.label} <span className="text-muted">({s.code})</span>
                    </li>
                  ))}
                </ul>
              </AdminQueryState>
              {canEdit ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    label={t("code")}
                    value={specialtyCode}
                    onChange={(e) => setSpecialtyCode(e.target.value)}
                  />
                  <Input
                    label={t("label")}
                    value={specialtyLabel}
                    onChange={(e) => setSpecialtyLabel(e.target.value)}
                  />
                  <Button
                    type="button"
                    className="sm:col-span-2"
                    loading={mutations.createSpecialty.isPending}
                    disabled={mutations.createSpecialty.isPending}
                    onClick={() =>
                      mutations.createSpecialty.mutateAsync({
                        code: specialtyCode,
                        label: specialtyLabel,
                      })
                    }
                  >
                    {t("addSpecialty")}
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-muted">{t("readOnly")}</p>
              )}
            </Card>

            <Card className="space-y-3 p-4">
              <h2 className="font-semibold">{t("cities")}</h2>
              <AdminQueryState
                isLoading={cities.isLoading}
                isFetching={cities.isFetching}
                isError={cities.isError}
                onRetry={() => cities.refetch()}
              >
                <Select
                  label={t("pickCity")}
                  value={cityId}
                  onChange={(e) => setCityId(e.target.value)}
                >
                  <option value="">{t("pickCity")}</option>
                  {(cities.data ?? []).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </AdminQueryState>
              {canEdit ? (
                <CityDistrictEditor
                  cityName={cityName}
                  setCityName={setCityName}
                  districtName={districtName}
                  setDistrictName={setDistrictName}
                  cityId={cityId}
                  onAddCity={() => mutations.createCity.mutateAsync(cityName)}
                  onAddDistrict={() =>
                    mutations.createDistrict.mutateAsync({
                      city_id: cityId,
                      name: districtName,
                    })
                  }
                  cityPending={mutations.createCity.isPending}
                  districtPending={mutations.createDistrict.isPending}
                  t={t}
                />
              ) : null}
              {cityId ? (
                <AdminQueryState isLoading={districts.isLoading} isError={districts.isError}>
                  <ul className="text-sm">
                    {districts.data?.map((d) => (
                      <li key={d.id}>{d.name}</li>
                    ))}
                  </ul>
                </AdminQueryState>
              ) : null}
            </Card>
          </>
        ) : null}

        {tab === "payments" ? (
          <Card className="space-y-3 p-4">
            <h2 className="font-semibold">{t("platform")}</h2>
            <AdminQueryState
              isLoading={catalog.isLoading}
              isFetching={catalog.isFetching}
              isError={catalog.isError}
              onRetry={() => catalog.refetch()}
            >
              <p className="text-sm text-muted">
                {t("testModeBanner", {
                  enabled: clientEnv.NEXT_PUBLIC_PAYMENT_TEST_MODE ? t("yes") : t("no"),
                  amount: clientEnv.NEXT_PUBLIC_PAYMENT_TEST_CHARGE_XAF,
                })}
              </p>
              <Input
                label={t("commissionBps")}
                hint={t("commissionPercentHint", { percent: commissionPercent })}
                value={commissionBps}
                inputMode="numeric"
                disabled={!canEdit}
                onChange={(e) => setCommissionBps(e.target.value)}
              />
              <Input
                label={t("largeWorkThreshold")}
                value={largeWorkXaf}
                inputMode="numeric"
                disabled={!canEdit}
                onChange={(e) => setLargeWorkXaf(e.target.value)}
              />
              {canEdit ? (
                <Button
                  type="button"
                  loading={settingsSaving}
                  disabled={settingsSaving}
                  onClick={savePaymentSettings}
                >
                  {t("savePlatform")}
                </Button>
              ) : (
                <p className="text-sm text-muted">{t("readOnly")}</p>
              )}
            </AdminQueryState>
          </Card>
        ) : null}

        {tab === "business" ? (
          <Card className="space-y-3 p-4">
            <h2 className="font-semibold">{t("businessRules")}</h2>
            <Select
              label={t("attributionRule")}
              value={attributionRule}
              disabled={!canEdit}
              onChange={(e) => setAttributionRule(e.target.value)}
            >
              <option value="first_accept">{t("attrFirstAccept")}</option>
              <option value="client_choice">{t("attrClientChoice")}</option>
            </Select>
            <Input
              label={t("disputeWindowHours")}
              value={disputeHours}
              inputMode="numeric"
              disabled={!canEdit}
              onChange={(e) => setDisputeHours(e.target.value)}
            />
            <Input
              label={t("nearbyTiers")}
              value={nearbyTiers}
              disabled={!canEdit}
              onChange={(e) => setNearbyTiers(e.target.value)}
              hint={t("nearbyTiersHint")}
            />
            {canEdit ? (
              <Button
                type="button"
                loading={settingsSaving}
                disabled={settingsSaving}
                onClick={saveBusinessSettings}
              >
                {t("saveBusiness")}
              </Button>
            ) : (
              <p className="text-sm text-muted">{t("readOnly")}</p>
            )}
          </Card>
        ) : null}
      </div>
    </AdminLayout>
  );
}

function CityDistrictEditor({
  cityName,
  setCityName,
  districtName,
  setDistrictName,
  cityId,
  onAddCity,
  onAddDistrict,
  cityPending,
  districtPending,
  t,
}: {
  cityName: string;
  setCityName: (v: string) => void;
  districtName: string;
  setDistrictName: (v: string) => void;
  cityId: string;
  onAddCity: () => void | Promise<unknown>;
  onAddDistrict: () => void | Promise<unknown>;
  cityPending: boolean;
  districtPending: boolean;
  t: (key: string, values?: Record<string, string | number>) => string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Input
        label={t("newCity")}
        value={cityName}
        onChange={(e) => setCityName(e.target.value)}
      />
      <Button
        type="button"
        loading={cityPending}
        disabled={cityPending}
        onClick={onAddCity}
      >
        {t("addCity")}
      </Button>
      <Input
        label={t("newDistrict")}
        value={districtName}
        onChange={(e) => setDistrictName(e.target.value)}
        disabled={!cityId}
      />
      <Button
        type="button"
        loading={districtPending}
        disabled={!cityId || districtPending}
        onClick={onAddDistrict}
      >
        {t("addDistrict")}
      </Button>
    </div>
  );
}
