"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/navigation";
import { Header } from "@/components/ui/header";
import { WizardTabs } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { CityCombobox } from "@/features/geo/components/city-combobox";
import { PageTransition } from "@/components/layout/page-transition";
import { LocationMap } from "@/components/map/location-map";
import { usePublicSpecialtiesQuery } from "@/lib/referential/use-public-specialties";
import { PILOT_SPECIALTIES } from "@/lib/referential/pilot-specialties";
import { CAMEROON_CITIES } from "@/lib/referential/cameroon-cities";
import {
  lookupCityCoordinates,
  matchCityOptionId,
  useDeclarationCitiesQuery,
} from "@/features/client-journey/hooks/use-declaration-cities-query";
import { resolveNearestCity } from "@/features/client-journey/lib/resolve-nearest-city";
import { TurnstileField } from "@/features/client-journey/components/turnstile-field";
import {
  useDeclarationDraftStore,
  usePendingDeclarationStore,
} from "@/features/client-journey/store/declaration-draft";
import { useCreateRequestMutation } from "@/features/client-journey/hooks/use-create-request";
import { createIdempotencyKey } from "@/features/client-journey/lib/idempotency";
import {
  declarationDraftSchema,
  resolveDeclarationContact,
} from "@/features/client-journey/schemas/declaration.schema";
import {
  readClientContactPhone,
  saveClientContactPhone,
} from "@/features/client-journey/lib/client-contact-phone";
import { useSessionStore } from "@/features/auth/store/session";
import { useAuthFlowStore } from "@/features/auth/store/auth-flow";
import { presignUploadFromFile } from "@/lib/files/presign-upload";
import { useFlushPendingDeclarations } from "@/features/client-journey/hooks/use-flush-pending-declarations";
import { DeclarationCategoryTile } from "@/features/client-journey/components/declaration-category-tile";
import {
  DeclarationPhotoField,
  type DeclarationPhotoItem,
} from "@/features/client-journey/components/declaration-photo-field";
import { DeclarationShell } from "@/features/client-journey/components/declaration-shell";
import { SPECIALTY_CATEGORY_MEDIA } from "@/features/client-journey/lib/specialty-category-media";
import { Skeleton } from "@/components/ui/skeleton";
import { BlockingOverlay } from "@/components/ui/blocking-overlay";
import { useNavigationLoadingStore } from "@/lib/navigation/navigation-loading-store";
import { declarationDefaultCenter } from "@/features/client-journey/store/sanitize-declaration-persist";
import {
  formatCameroonPhoneInput,
  getCameroonPhoneIssue,
  type CameroonPhoneIssue,
} from "@/lib/phone/cameroon-phone";
/** /declarer exige une session — pas d’étape contact séparée. */
const STEPS = 3;
const LAST_STEP = STEPS - 1;

const PHONE_ISSUE_KEYS: Record<
  CameroonPhoneIssue,
  "phoneRequired" | "phoneIncomplete" | "phoneInvalid"
> = {
  required: "phoneRequired",
  incomplete: "phoneIncomplete",
  invalid: "phoneInvalid",
};
const TAB_ID_PREFIX = "declare-step";

type SpecialtyCode = (typeof PILOT_SPECIALTIES)[number]["id"];

function isSpecialtyCode(value: string): value is SpecialtyCode {
  return value in SPECIALTY_CATEGORY_MEDIA;
}

export function DeclarationWizard() {
  const t = useTranslations("ClientJourney.declare");
  const tHome = useTranslations("ClientJourney.home");
  const router = useRouter();
  const params = useSearchParams();
  const presetSpecialty = params.get("specialty");

  const step = useDeclarationDraftStore((s) => s.step);
  const draft = useDeclarationDraftStore((s) => s.draft);
  const idempotencyKey = useDeclarationDraftStore((s) => s.idempotencyKey);
  const setStep = useDeclarationDraftStore((s) => s.setStep);
  const patchDraft = useDeclarationDraftStore((s) => s.patchDraft);
  const setIdempotencyKey = useDeclarationDraftStore((s) => s.setIdempotencyKey);
  const reset = useDeclarationDraftStore((s) => s.reset);
  const enqueue = usePendingDeclarationStore((s) => s.enqueue);
  const sessionUser = useSessionStore((s) => s.user);
  const pendingPhone = useAuthFlowStore((s) => s.pendingPhone);

  useFlushPendingDeclarations();

  const [storeReady, setStoreReady] = useState(() =>
    useDeclarationDraftStore.persist.hasHydrated(),
  );

  useEffect(() => {
    if (useDeclarationDraftStore.persist.hasHydrated()) {
      setStoreReady(true);
      return;
    }
    return useDeclarationDraftStore.persist.onFinishHydration(() => {
      setStoreReady(true);
    });
  }, []);

  const citiesQ = useDeclarationCitiesQuery();
  const cityOptions = useMemo(() => citiesQ.data ?? [], [citiesQ.data]);
  const specialtiesQ = usePublicSpecialtiesQuery();
  const specialtyOptions = useMemo(() => specialtiesQ.data ?? [], [specialtiesQ.data]);

  const mutation = useCreateRequestMutation();
  const isSubmittingRequest = mutation.isPending;
  const navPending = useNavigationLoadingStore((s) => s.depth > 0);
  const submitBlocking = isSubmittingRequest || navPending;
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoUploadProgress, setPhotoUploadProgress] = useState(0);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoItems, setPhotoItems] = useState<DeclarationPhotoItem[]>([]);
  const photoItemsRef = useRef(photoItems);
  photoItemsRef.current = photoItems;
  const [geoLoading, setGeoLoading] = useState(false);
  const [contactTouched, setContactTouched] = useState({ phone: false });

  const specialtyId = draft.specialtyId ?? "";

  useEffect(() => {
    if (!presetSpecialty || specialtyOptions.length === 0 || draft.specialtyId) {
      return;
    }
    const match = specialtyOptions.find(
      (s) => s.id === presetSpecialty || s.code === presetSpecialty,
    );
    if (match) {
      patchDraft({ specialtyId: match.id });
    }
  }, [draft.specialtyId, patchDraft, presetSpecialty, specialtyOptions]);

  const selectedSpecialty = useMemo(
    () => specialtyOptions.find((s) => s.id === specialtyId || s.code === specialtyId),
    [specialtyId, specialtyOptions],
  );

  const mapCenter = useMemo(() => {
    const lat = draft.latitude;
    const lng = draft.longitude;
    const validLat =
      typeof lat === "number" && Number.isFinite(lat) && lat >= -90 && lat <= 90;
    const validLng =
      typeof lng === "number" && Number.isFinite(lng) && lng >= -180 && lng <= 180;
    return {
      latitude: validLat ? lat : declarationDefaultCenter.latitude,
      longitude: validLng ? lng : declarationDefaultCenter.longitude,
    };
  }, [draft.latitude, draft.longitude]);

  const stepLabels = useMemo(
    () => [t("stepCategory"), t("stepDetails"), t("stepFinalize")],
    [t],
  );

  const stepSubtitles = useMemo(
    () => [t("categoryLabel"), t("descriptionHint"), t("stepFinalizeHint")],
    [t],
  );

  const resolvedContact = useMemo(
    () =>
      resolveDeclarationContact({
        sessionEmail: sessionUser?.email,
        draftEmail: draft.email,
        draftPhone: draft.phone,
        pendingPhone,
        storedPhone: readClientContactPhone(),
      }),
    [draft.email, draft.phone, pendingPhone, sessionUser?.email],
  );

  const hasStoredPhone = Boolean(resolvedContact.phone);

  useEffect(() => {
    const patch: Partial<typeof draft> = {};
    if (sessionUser?.email && !draft.email) {
      patch.email = sessionUser.email;
    }
    if (!draft.phone && resolvedContact.phone) {
      patch.phone = resolvedContact.phone;
    }
    if (Object.keys(patch).length > 0) {
      patchDraft(patch);
    }
  }, [draft.email, draft.phone, patchDraft, resolvedContact.phone, sessionUser?.email]);

  useEffect(() => {
    if (step > LAST_STEP) setStep(LAST_STEP);
  }, [setStep, step]);

  const phoneFieldError = useMemo(() => {
    if (!contactTouched.phone) return undefined;
    const issue = getCameroonPhoneIssue(draft.phone ?? "");
    return issue ? t(PHONE_ISSUE_KEYS[issue]) : undefined;
  }, [contactTouched.phone, draft.phone, t]);

  const panelImageSrc = useMemo(() => {
    const code = selectedSpecialty?.code;
    if (code && isSpecialtyCode(code)) {
      return SPECIALTY_CATEGORY_MEDIA[code].src;
    }
    return "/landing/hero-technicien.png";
  }, [selectedSpecialty?.code]);

  const panelImageAlt = useMemo(() => {
    const code = selectedSpecialty?.code;
    if (code && isSpecialtyCode(code)) {
      return tHome(SPECIALTY_CATEGORY_MEDIA[code].altKey);
    }
    return t("panelImageAlt");
  }, [selectedSpecialty?.code, t, tHome]);

  const applyMapLocation = useCallback(
    (latitude: number, longitude: number) => {
      const nearest = resolveNearestCity(latitude, longitude, CAMEROON_CITIES);
      const cityId =
        nearest && cityOptions.length > 0
          ? matchCityOptionId(nearest.name, cityOptions) || nearest.id
          : nearest?.id;
      patchDraft({
        latitude,
        longitude,
        ...(cityId ? { cityId } : {}),
      });
    },
    [cityOptions, patchDraft],
  );

  const handleTurnstileToken = useCallback(
    (token: string) => patchDraft({ turnstileToken: token }),
    [patchDraft],
  );

  const handlePhoneChange = useCallback(
    (raw: string) => {
      const formatted = formatCameroonPhoneInput(raw);
      patchDraft({ phone: formatted });
      if (getCameroonPhoneIssue(formatted) === null) {
        saveClientContactPhone(formatted);
      }
    },
    [patchDraft],
  );

  const selectCity = useCallback(
    (cityId: string) => {
      if (!cityId) {
        patchDraft({ cityId: undefined });
        return;
      }
      const coords = lookupCityCoordinates(cityId, cityOptions);
      patchDraft({
        cityId,
        ...(coords ? { latitude: coords.latitude, longitude: coords.longitude } : {}),
      });
    },
    [cityOptions, patchDraft],
  );

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      setFieldError(t("geoUnavailable"));
      return;
    }
    setGeoLoading(true);
    setFieldError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        applyMapLocation(pos.coords.latitude, pos.coords.longitude);
        setFieldError(null);
        setGeoLoading(false);
      },
      () => {
        setFieldError(t("geoDenied"));
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  }, [applyMapLocation, t]);

  const handlePhotoFiles = useCallback(
    async (files: FileList) => {
      const maxPhotos = 10;
      const current = draft.photoFileIds ?? [];
      const slotsLeft = maxPhotos - current.length;
      if (slotsLeft <= 0) return;

      const queue = Array.from(files).slice(0, slotsLeft);
      setUploading(true);
      setPhotoError(null);
      setFieldError(null);

      const nextIds = [...current];
      const nextPreviews = [...photoItems];

      try {
        for (const file of queue) {
          setPhotoUploadProgress(0);
          const { fileId, previewUrl } = await presignUploadFromFile(
            file,
            "request_photo",
            {
              onProgress: setPhotoUploadProgress,
            },
          );
          nextIds.push(fileId);
          nextPreviews.push({ fileId, previewUrl: previewUrl ?? "" });
          patchDraft({ photoFileIds: [...nextIds] });
          setPhotoItems([...nextPreviews]);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : t("photoError");
        setPhotoError(message);
        setFieldError(message);
      } finally {
        setUploading(false);
        setPhotoUploadProgress(0);
      }
    },
    [draft.photoFileIds, patchDraft, photoItems, t],
  );

  const handlePhotoRemove = useCallback(
    (fileId: string) => {
      const target = photoItems.find((item) => item.fileId === fileId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      setPhotoItems((items) => items.filter((item) => item.fileId !== fileId));
      patchDraft({
        photoFileIds: (draft.photoFileIds ?? []).filter((id) => id !== fileId),
      });
    },
    [draft.photoFileIds, patchDraft, photoItems],
  );

  useEffect(
    () => () => {
      for (const item of photoItemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    },
    [],
  );

  async function submit() {
    setFieldError(null);
    const contact = resolveDeclarationContact({
      sessionEmail: sessionUser?.email,
      draftEmail: draft.email,
      draftPhone: draft.phone,
      pendingPhone,
      storedPhone: readClientContactPhone(),
    });
    if (!hasStoredPhone) {
      setContactTouched({ phone: true });
    }
    const parsed = declarationDraftSchema.safeParse({
      ...draft,
      specialtyId,
      phone: contact.phone || draft.phone || "",
      email: contact.email || draft.email || "",
    });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? t("invalidForm"));
      return;
    }
    const key = idempotencyKey ?? createIdempotencyKey("request");
    if (!idempotencyKey) setIdempotencyKey(key);
    const payload = {
      specialty_id: parsed.data.specialtyId,
      description: parsed.data.description,
      urgency: parsed.data.urgency,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      city_id: parsed.data.cityId ?? null,
      district_id: parsed.data.districtId ?? null,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      photo_file_ids: parsed.data.photoFileIds ?? [],
      assignment_mode: parsed.data.assignmentMode,
      turnstile_token: parsed.data.turnstileToken,
    };
    if (!navigator.onLine) {
      enqueue({
        idempotencyKey: key,
        payload: parsed.data,
        createdAt: Date.now(),
      });
      setFieldError(t("queuedOffline"));
      return;
    }
    try {
      const result = await mutation.mutateAsync({ payload, idempotencyKey: key });
      reset();
      router.push(`/demandes/${result.id}`);
    } catch (error) {
      setFieldError(error instanceof Error ? error.message : t("submitError"));
    }
  }

  function selectStep(index: number) {
    if (submitBlocking) return;
    if (index > step) return;
    setFieldError(null);
    setStep(index);
  }

  function next() {
    if (submitBlocking) return;
    if (step === 0 && !specialtyId) {
      setFieldError(t("pickCategory"));
      return;
    }
    if (step < LAST_STEP) setStep(step + 1);
    else void submit();
  }

  const panelId = `${TAB_ID_PREFIX}-panel-${step}`;
  const tabId = `${TAB_ID_PREFIX}-tab-${step}`;

  if (!storeReady) {
    return (
      <div className="min-h-dvh bg-canvas px-4 py-10" aria-busy="true">
        <Skeleton className="mx-auto mb-6 h-8 max-w-md w-full rounded-[var(--radius-md)]" />
        <Skeleton className="mx-auto h-12 max-w-lg w-full rounded-[var(--radius-lg)]" />
        <Skeleton className="mx-auto mt-4 h-80 max-w-lg w-full rounded-[var(--radius-xl)]" />
      </div>
    );
  }

  return (
    <PageTransition>
      <BlockingOverlay
        open={submitBlocking}
        label={t("submitLoadingTitle")}
        description={t("submitLoadingHint")}
      />
      <DeclarationShell imageSrc={panelImageSrc} imageAlt={panelImageAlt}>
        <div
          className="flex min-h-0 flex-1 flex-col lg:min-h-full"
          aria-hidden={submitBlocking || undefined}
          inert={submitBlocking || undefined}
        >
          <div className="min-h-0 flex-1 overflow-y-auto pb-4 lg:pr-1">
            <header className="mb-5 space-y-1 lg:mb-5">
              <div className="lg:hidden">
                <Header
                  back={
                    <Link href="/accueil" className="text-sm font-semibold text-trust">
                      {t("backHome")}
                    </Link>
                  }
                  title={t("title")}
                  subtitle={t("subtitleAuthenticated")}
                />
              </div>
              <div className="hidden space-y-1 lg:block">
                <h1 className="text-2xl font-bold text-ink-primary">{t("title")}</h1>
                <p className="text-sm leading-relaxed text-muted">
                  {t("subtitleAuthenticated")}
                </p>
              </div>
            </header>

            <div className="mb-4 lg:mb-6">
              <WizardTabs
                labels={stepLabels}
                currentIndex={step}
                onSelect={selectStep}
                ariaLabel={t("title")}
                idPrefix={TAB_ID_PREFIX}
              />
            </div>

            {fieldError ? (
              <p
                className="mb-4 rounded-[var(--radius-md)] border border-error/25 bg-error-bg px-4 py-3 text-sm text-error"
                role="alert"
              >
                {fieldError}
              </p>
            ) : null}

            <Card className="overflow-hidden p-0 shadow-[var(--shadow-2)] lg:rounded-[var(--radius-xl)]">
              <div
                role="tabpanel"
                id={panelId}
                aria-labelledby={tabId}
                className="space-y-5 bg-surface p-4 lg:space-y-6 lg:p-8 lg:pb-6"
              >
                <div className="border-b border-hairline pb-4 lg:pb-5">
                  <h2 className="text-lg font-bold text-ink-primary lg:text-xl">
                    {stepLabels[step]}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {stepSubtitles[step]}
                  </p>
                </div>

                {step === 0 ? (
                  <>
                    <div
                      className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3 lg:gap-4"
                      role="group"
                      aria-label={t("categoryLabel")}
                    >
                      {specialtyOptions.map((spec) => (
                        <DeclarationCategoryTile
                          key={spec.id}
                          specialty={spec}
                          selected={specialtyId === spec.id}
                          className={
                            spec.id === "mecanique"
                              ? "col-span-2 mx-auto w-full max-w-[16rem] lg:col-span-1 lg:max-w-none"
                              : undefined
                          }
                          onClick={() => patchDraft({ specialtyId: spec.id })}
                        />
                      ))}
                    </div>
                    <fieldset className="space-y-3 border-t border-hairline pt-5">
                      <legend className="text-xs font-semibold uppercase tracking-wide text-muted">
                        {t("assignmentLabel")}
                      </legend>
                      <SegmentedControl
                        ariaLabel={t("assignmentLabel")}
                        value={draft.assignmentMode ?? "platform"}
                        onChange={(value) =>
                          patchDraft({ assignmentMode: value as "platform" | "choose" })
                        }
                        options={[
                          { value: "platform", label: t("assignmentPlatform") },
                          { value: "choose", label: t("assignmentChoose") },
                        ]}
                        className="lg:max-w-xl"
                      />
                    </fieldset>
                  </>
                ) : null}

                {step === 1 ? (
                  <>
                    <Textarea
                      label={t("descriptionLabel")}
                      id="description"
                      value={draft.description ?? ""}
                      onChange={(e) => patchDraft({ description: e.target.value })}
                      rows={5}
                      className="lg:min-h-44"
                      aria-describedby="description-hint"
                    />
                    <p id="description-hint" className="sr-only">
                      {t("descriptionHint")}
                    </p>
                    <DeclarationPhotoField
                      items={photoItems}
                      uploading={uploading}
                      uploadProgress={photoUploadProgress}
                      error={photoError ?? undefined}
                      onPickFiles={(list) => void handlePhotoFiles(list)}
                      onRemove={handlePhotoRemove}
                    />
                  </>
                ) : null}

                {step === 2 ? (
                  <div className="space-y-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                      <Button
                        type="button"
                        variant="secondary"
                        fullWidth
                        loading={geoLoading}
                        className="shrink-0 sm:w-auto sm:min-w-[12.5rem]"
                        onClick={locate}
                      >
                        {t("useGps")}
                      </Button>
                      <CityCombobox
                        id="city"
                        className="min-w-0 flex-1"
                        label={t("cityLabel")}
                        placeholder={t("cityPlaceholder")}
                        value={draft.cityId ?? ""}
                        disabled={citiesQ.isLoading}
                        source="admin"
                        onValueChange={(cityId) => selectCity(cityId)}
                      />
                    </div>
                    <LocationMap
                      center={mapCenter}
                      interactive
                      className="sm:h-[min(46dvh,24rem)] lg:min-h-[20rem]"
                      onCenterChange={(lat, lng) => {
                        applyMapLocation(lat, lng);
                      }}
                      ariaLabel={t("mapAria")}
                    />
                    {sessionUser?.email ? (
                      <p className="rounded-[var(--radius-md)] border border-hairline bg-canvas px-4 py-3 text-sm text-muted">
                        {t("contactPrefilled", { email: sessionUser.email })}
                      </p>
                    ) : null}
                    {!hasStoredPhone &&
                    getCameroonPhoneIssue(draft.phone ?? "") !== null ? (
                      <Input
                        label={t("phoneLabel")}
                        id="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="numeric"
                        placeholder={t("phonePlaceholder")}
                        error={phoneFieldError}
                        value={draft.phone ?? ""}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        onBlur={() =>
                          setContactTouched((state) => ({ ...state, phone: true }))
                        }
                      />
                    ) : null}
                    <SegmentedControl
                      ariaLabel={t("urgencyLabel")}
                      value={draft.urgency ?? "normal"}
                      onChange={(value) =>
                        patchDraft({ urgency: value as "normal" | "urgent" })
                      }
                      options={[
                        { value: "normal", label: t("urgencyNormal") },
                        { value: "urgent", label: t("urgencyUrgent") },
                      ]}
                    />
                    <TurnstileField
                      value={draft.turnstileToken ?? ""}
                      onChange={handleTurnstileToken}
                    />
                  </div>
                ) : null}
              </div>
            </Card>
          </div>

          <div className="sticky bottom-0 z-10 mt-auto shrink-0 border-t border-hairline bg-surface/95 p-4 shadow-[var(--shadow-2)] backdrop-blur-sm lg:flex lg:justify-end lg:gap-3 lg:px-0 lg:py-4">
            {step > 0 ? (
              <Button
                type="button"
                variant="secondary"
                fullWidth
                className="lg:min-h-11 lg:w-auto lg:min-w-36 lg:flex-none"
                disabled={submitBlocking}
                onClick={() => setStep(step - 1)}
              >
                {t("back")}
              </Button>
            ) : null}
            <Button
              type="button"
              fullWidth
              className="lg:min-h-11 lg:w-auto lg:min-w-44 lg:flex-none"
              loading={submitBlocking || uploading}
              disabled={submitBlocking || uploading}
              onClick={next}
            >
              {step === LAST_STEP ? t("submit") : t("continue")}
            </Button>
          </div>
        </div>
      </DeclarationShell>
    </PageTransition>
  );
}
