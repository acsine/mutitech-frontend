"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useSessionStore } from "@/features/auth/store/session";
import { PLATFORM_SETTING_KEYS } from "@/features/admin-console/lib/settings-keys";
import {
  useCitiesQuery,
  useDistrictsQuery,
  usePlatformSettingQuery,
  useReferentialMutations,
  useSpecialtiesQuery,
} from "@/features/admin-console/hooks/use-admin-referential";
import { AdminLayout } from "./admin-layout";
import { AdminQueryState } from "./admin-query-state";

export function SettingsScreen() {
  const t = useTranslations("Admin.settings");
  const role = useSessionStore((s) => s.user?.role);
  const canEdit = role === "admin_principal";
  const specialties = useSpecialtiesQuery();
  const cities = useCitiesQuery();
  const mutations = useReferentialMutations();

  const [cityId, setCityId] = useState("");
  const districts = useDistrictsQuery(cityId || undefined);

  const commission = usePlatformSettingQuery(PLATFORM_SETTING_KEYS.commission);
  const attribution = usePlatformSettingQuery(PLATFORM_SETTING_KEYS.attributionRule);

  const [commissionBps, setCommissionBps] = useState("");
  const [attributionRule, setAttributionRule] = useState("first_accept");

  useEffect(() => {
    const bps = commission.data?.value.bps;
    if (typeof bps === "number") setCommissionBps(String(bps));
    const rule = attribution.data?.value.rule;
    if (typeof rule === "string") setAttributionRule(rule);
  }, [attribution.data, commission.data]);

  const [specialtyCode, setSpecialtyCode] = useState("");
  const [specialtyLabel, setSpecialtyLabel] = useState("");
  const [cityName, setCityName] = useState("");
  const [districtName, setDistrictName] = useState("");

  return (
    <AdminLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        <Card className="space-y-3 p-4">
          <h2 className="font-semibold">{t("specialties")}</h2>
          <AdminQueryState
            isLoading={specialties.isLoading}
            isError={specialties.isError}
            onRetry={() => void specialties.refetch()}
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
                onClick={() =>
                  void mutations.createSpecialty.mutateAsync({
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
            isError={cities.isError}
            onRetry={() => void cities.refetch()}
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
              onAddCity={() => void mutations.createCity.mutateAsync(cityName)}
              onAddDistrict={() =>
                void mutations.createDistrict.mutateAsync({
                  city_id: cityId,
                  name: districtName,
                })
              }
              t={t}
            />
          ) : null}
          {cityId ? (
            <AdminQueryState
              isLoading={districts.isLoading}
              isError={districts.isError}
            >
              <ul className="text-sm">
                {districts.data?.map((d) => (
                  <li key={d.id}>{d.name}</li>
                ))}
              </ul>
            </AdminQueryState>
          ) : null}
        </Card>

        <Card className="space-y-3 p-4">
          <h2 className="font-semibold">{t("platform")}</h2>
          <Input
            label={t("commissionBps")}
            value={commissionBps}
            inputMode="numeric"
            disabled={!canEdit}
            onChange={(e) => setCommissionBps(e.target.value)}
          />
          <Select
            label={t("attributionRule")}
            value={attributionRule}
            disabled={!canEdit}
            onChange={(e) => setAttributionRule(e.target.value)}
          >
            <option value="first_accept">{t("attrFirstAccept")}</option>
            <option value="client_choice">{t("attrClientChoice")}</option>
          </Select>
          {canEdit ? (
            <Button
              type="button"
              onClick={() => {
                void mutations.upsertSetting.mutateAsync({
                  key: PLATFORM_SETTING_KEYS.commission,
                  value: { bps: Number(commissionBps) },
                  description: t("commissionDesc"),
                });
                void mutations.upsertSetting.mutateAsync({
                  key: PLATFORM_SETTING_KEYS.attributionRule,
                  value: { rule: attributionRule },
                  description: t("attributionDesc"),
                });
              }}
            >
              {t("savePlatform")}
            </Button>
          ) : (
            <p className="text-sm text-muted">{t("readOnly")}</p>
          )}
        </Card>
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
  t,
}: {
  cityName: string;
  setCityName: (v: string) => void;
  districtName: string;
  setDistrictName: (v: string) => void;
  cityId: string;
  onAddCity: () => void;
  onAddDistrict: () => void;
  t: (key: string) => string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Input
        label={t("newCity")}
        value={cityName}
        onChange={(e) => setCityName(e.target.value)}
      />
      <Button type="button" onClick={onAddCity}>
        {t("addCity")}
      </Button>
      <Input
        label={t("newDistrict")}
        value={districtName}
        onChange={(e) => setDistrictName(e.target.value)}
        disabled={!cityId}
      />
      <Button type="button" disabled={!cityId} onClick={onAddDistrict}>
        {t("addDistrict")}
      </Button>
    </div>
  );
}
