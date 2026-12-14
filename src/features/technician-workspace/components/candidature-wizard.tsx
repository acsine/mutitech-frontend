"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { resolveCandidatureCityId } from "@/features/auth/lib/resolve-candidature-city-id";
import { useRouter } from "@/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Header } from "@/components/ui/header";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Stepper } from "@/components/ui/stepper";
import { MapPanel } from "./map-panel";
import { ServiceZoneFields } from "./service-zone-fields";
import { clampServiceZoneRadiusKm } from "@/features/technician-workspace/lib/service-zone";
import { cn } from "@/lib/cn";
import {
  candidatureConsentSchema,
  candidatureDocumentsSchema,
  candidatureIdentitySchema,
  candidatureSkillsSchema,
  candidatureZoneSchema,
  type CandidatureIdentityValues,
  type CandidatureSkillsValues,
  type CandidatureZoneValues,
} from "@/features/technician-workspace/schemas/candidature.schema";
import { useCandidatureDraftStore } from "@/features/technician-workspace/store/candidature-draft";
import {
  useLinkDocumentMutation,
  useSaveSpecialtiesMutation,
  useSaveZonesMutation,
} from "@/features/technician-workspace/hooks/use-candidature-mutations";
import {
  usePatchTechnicianProfileMutation,
  useSubmitCandidatureMutation,
  useTechnicianProfileQuery,
} from "@/features/technician-workspace/hooks/use-technician-profile";
import { useTechnicianCitiesQuery } from "@/features/technician-workspace/hooks/use-cities-query";
import { useSpecialtiesQuery } from "@/features/technician-workspace/hooks/use-specialties-query";
import { useFileUpload } from "@/features/technician-workspace/hooks/use-file-upload";
import { ValidatedFileField } from "@/components/ui/validated-file-field";
import {
  validateIdentityDocumentBeforeUpload,
  validateProfilePhotoBeforeUpload,
} from "@/lib/files/validate-upload-file";
import { canEditCandidature } from "@/features/technician-workspace/lib/status";
import { useTechnicianDocumentsQuery } from "@/features/technician-workspace/hooks/use-technician-documents";
import { StoredFilePreview } from "@/features/technician-workspace/components/stored-file-preview";

const STEPS = ["identity", "zone", "skills", "documents", "review"] as const;

export function CandidatureWizard() {
  const t = useTranslations("Technician.candidature");
  const reduced = useReducedMotion();
  const router = useRouter();
  const step = useCandidatureDraftStore((s) => s.step);
  const setStep = useCandidatureDraftStore((s) => s.setStep);
  const draft = useCandidatureDraftStore();
  const touchSaved = useCandidatureDraftStore((s) => s.touchSaved);
  const profileQ = useTechnicianProfileQuery();
  const patchProfile = usePatchTechnicianProfileMutation();
  const saveZones = useSaveZonesMutation();
  const saveSpecs = useSaveSpecialtiesMutation();
  const linkDoc = useLinkDocumentMutation();
  const submit = useSubmitCandidatureMutation();
  const citiesQ = useTechnicianCitiesQuery();
  const specialtiesQ = useSpecialtiesQuery();
  const photoUpload = useFileUpload("profile_photo", "candidature-photo");
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);

  const stepLabels = useMemo(() => STEPS.map((key) => t(`steps.${key}`)), [t]);

  const identityForm = useForm<CandidatureIdentityValues>({
    resolver: zodResolver(candidatureIdentitySchema),
    defaultValues: {
      displayName: draft.identity.displayName ?? profileQ.data?.display_name ?? "",
      bio: draft.identity.bio ?? profileQ.data?.bio ?? "",
      photoFileId: draft.identity.photoFileId ?? profileQ.data?.photo_file_id ?? "",
      cityId: draft.identity.cityId ?? profileQ.data?.city_id ?? "",
    },
  });

  useEffect(() => {
    const cities = citiesQ.data;
    if (!cities?.length) return;
    const current = draft.identity.cityId ?? identityForm.getValues("cityId");
    const resolved = resolveCandidatureCityId(current, cities);
    if (resolved && resolved !== current) {
      identityForm.setValue("cityId", resolved);
      draft.patchIdentity({ cityId: resolved });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- résolution unique quand le référentiel villes arrive
  }, [citiesQ.data]);

  const zoneDefaults: CandidatureZoneValues = {
    latitude: draft.zone.latitude ?? 3.87,
    longitude: draft.zone.longitude ?? 11.52,
    radiusKm: clampServiceZoneRadiusKm(draft.zone.radiusKm ?? 10),
  };

  const skillsForm = useForm<CandidatureSkillsValues>({
    resolver: zodResolver(candidatureSkillsSchema),
    defaultValues: {
      specialtyIds: draft.skills.specialtyIds ?? [],
      yearsExperience:
        draft.skills.yearsExperience ?? profileQ.data?.years_experience ?? 0,
    },
  });

  const persistStep0 = identityForm.handleSubmit(async (values) => {
    setGlobalError(null);
    draft.patchIdentity(values);
    await patchProfile.mutateAsync({
      display_name: values.displayName,
      bio: values.bio ?? null,
      photo_file_id: values.photoFileId,
      city_id: values.cityId,
      years_experience: skillsForm.getValues("yearsExperience"),
    });
    touchSaved();
    setStep(1);
  });

  const persistStep1 = async () => {
    setGlobalError(null);
    const parsed = candidatureZoneSchema.safeParse(zoneDefaults);
    if (!parsed.success) {
      setGlobalError(parsed.error.errors[0]?.message ?? t("zoneError"));
      return;
    }
    draft.patchZone(parsed.data);
    await saveZones.mutateAsync(parsed.data);
    touchSaved();
    setStep(2);
  };

  const persistStep2 = skillsForm.handleSubmit(async (values) => {
    setGlobalError(null);
    draft.patchSkills(values);
    await saveSpecs.mutateAsync({ specialtyIds: values.specialtyIds });
    await patchProfile.mutateAsync({ years_experience: values.yearsExperience });
    touchSaved();
    setStep(3);
  });

  const persistStep3 = async () => {
    setGlobalError(null);
    const docs = candidatureDocumentsSchema.safeParse(draft.documents);
    if (!docs.success) {
      setGlobalError(docs.error.errors[0]?.message ?? t("docsError"));
      return;
    }
    for (const id of docs.data.identityFileIds) {
      await linkDoc.mutateAsync({ file_id: id, doc_type: "identity" });
    }
    for (const id of docs.data.diplomaFileIds) {
      await linkDoc.mutateAsync({ file_id: id, doc_type: "diploma" });
    }
    for (const id of docs.data.portfolioFileIds) {
      await linkDoc.mutateAsync({ file_id: id, doc_type: "portfolio" });
    }
    touchSaved();
    setStep(4);
  };

  const persistSubmit = async () => {
    setGlobalError(null);
    const consent = candidatureConsentSchema.safeParse({
      termsAccepted: draft.consentTerms,
      privacyAccepted: draft.consentPrivacy,
    });
    if (!consent.success) {
      setGlobalError(consent.error.errors[0]?.message ?? t("consentError"));
      return;
    }
    await submit.mutateAsync();
    draft.resetDraft();
    router.push("/technicien/statut");
  };

  const onPhoto = useCallback(
    async (file: File) => {
      validateProfilePhotoBeforeUpload(file);
      const fileId = await photoUpload.uploadFile(file);
      identityForm.setValue("photoFileId", fileId, { shouldValidate: true });
      draft.patchIdentity({ photoFileId: fileId });
    },
    [draft, identityForm, photoUpload],
  );

  if (profileQ.data && !canEditCandidature(profileQ.data.status)) {
    return (
      <Card className="p-4 text-sm text-muted">
        {t("locked")}{" "}
        <Link href="/technicien/statut" className="text-trust">
          {t("backStatus")}
        </Link>
      </Card>
    );
  }

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      className="mx-auto flex w-full max-w-full flex-col gap-4 pb-6 lg:max-w-3xl"
    >
      <Header
        title={t("title")}
        subtitle={t("subtitle")}
        back={
          step > 0 ? (
            <Button
              type="button"
              variant="ghost"
              aria-label={t("back")}
              onClick={() => setStep(Math.max(0, step - 1) as typeof step)}
            >
              <ChevronLeft className="size-5" aria-hidden />
            </Button>
          ) : (
            <Link
              href="/technicien/statut"
              className="text-trust text-sm font-semibold"
            >
              {t("back")}
            </Link>
          )
        }
      />
      <Stepper steps={stepLabels} currentIndex={step} />
      {draft.lastSavedAt ? (
        <p className="text-[12px] text-muted" role="status">
          {t("draftSaved", {
            date: new Date(draft.lastSavedAt).toLocaleString("fr-FR"),
          })}
        </p>
      ) : null}
      {globalError ? (
        <p className="text-sm text-error" role="alert">
          {globalError}
        </p>
      ) : null}

      {step === 0 ? (
        <form className="flex flex-col gap-3" onSubmit={persistStep0}>
          <Input
            label={t("displayName")}
            error={identityForm.formState.errors.displayName?.message}
            {...identityForm.register("displayName")}
          />
          <Textarea label={t("bio")} {...identityForm.register("bio")} />
          <Select
            label={t("city")}
            value={identityForm.watch("cityId")}
            onChange={(e) =>
              identityForm.setValue("cityId", e.target.value, {
                shouldValidate: true,
              })
            }
            error={identityForm.formState.errors.cityId?.message}
          >
            <option value="">{t("cityPlaceholder")}</option>
            {(citiesQ.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <div>
            <label className="text-[13px] font-semibold">{t("photo")}</label>
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="mt-2 block w-full text-sm"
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
          </div>
          <Button type="submit" loading={patchProfile.isPending}>
            {t("continue")}
          </Button>
        </form>
      ) : null}

      {step === 1 ? (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
          <div
            className={cn(
              "relative w-full shrink-0",
              "h-[min(42dvh,20rem)] min-h-[15rem]",
              "max-lg:-mx-[var(--layout-gutter)] max-lg:w-[calc(100%+2*var(--layout-gutter))]",
              "lg:min-h-[22rem] lg:flex-1",
            )}
          >
            <MapPanel
              center={{
                latitude: zoneDefaults.latitude,
                longitude: zoneDefaults.longitude,
              }}
              interactive
              onCenterChange={(lat, lng) => {
                draft.patchZone({ latitude: lat, longitude: lng });
              }}
              className="h-full min-h-0 w-full max-lg:rounded-none max-lg:border-x-0 lg:rounded-[var(--radius-lg)]"
            />
          </div>
          <div className="flex flex-col gap-3 lg:w-80 lg:shrink-0">
            <ServiceZoneFields
              values={zoneDefaults}
              editable
              geoLoading={geoLoading}
              onChange={(patch) => draft.patchZone(patch)}
              onLocate={() => {
                if (!navigator.geolocation || geoLoading) return;
                setGeoLoading(true);
                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    draft.patchZone({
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
            <Button
              type="button"
              loading={saveZones.isPending}
              onClick={() => void persistStep1()}
            >
              {t("continue")}
            </Button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <form className="flex flex-col gap-3" onSubmit={persistStep2}>
          <fieldset className="flex flex-col gap-2">
            <legend className="text-[13px] font-semibold">{t("specialties")}</legend>
            {(specialtiesQ.data ?? []).map((spec) => {
              const selected = skillsForm.watch("specialtyIds") ?? [];
              const checked = selected.includes(spec.id);
              return (
                <label
                  key={spec.id}
                  className="flex min-h-11 items-center gap-2 rounded-md border border-hairline px-3"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      const next = checked
                        ? selected.filter((id) => id !== spec.id)
                        : [...selected, spec.id];
                      skillsForm.setValue("specialtyIds", next, {
                        shouldValidate: true,
                      });
                    }}
                  />
                  <span className="text-sm">{spec.label}</span>
                </label>
              );
            })}
          </fieldset>
          <Input
            label={t("experience")}
            type="number"
            inputMode="numeric"
            error={skillsForm.formState.errors.yearsExperience?.message}
            {...skillsForm.register("yearsExperience")}
          />
          <Button type="submit" loading={saveSpecs.isPending}>
            {t("continue")}
          </Button>
        </form>
      ) : null}

      {step === 3 ? (
        <DocumentsStep
          onContinue={() => void persistStep3()}
          loading={linkDoc.isPending}
        />
      ) : null}

      {step === 4 ? (
        <div className="flex flex-col gap-3">
          <Card className="p-4 text-sm text-ink-secondary">{t("reviewHint")}</Card>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.consentTerms}
              onChange={(e) => draft.setConsent(e.target.checked, draft.consentPrivacy)}
            />
            {t("terms")}
          </label>
          <label className="flex gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.consentPrivacy}
              onChange={(e) => draft.setConsent(draft.consentTerms, e.target.checked)}
            />
            {t("privacy")}
          </label>
          <Button
            type="button"
            loading={submit.isPending}
            onClick={() => void persistSubmit()}
          >
            {t("submit")}
          </Button>
        </div>
      ) : null}
    </motion.div>
  );
}

function DocumentsStep({
  onContinue,
  loading,
}: {
  onContinue: () => void;
  loading: boolean;
}) {
  const t = useTranslations("Technician.candidature");
  const draft = useCandidatureDraftStore();
  const profileQ = useTechnicianProfileQuery();
  const docsQ = useTechnicianDocumentsQuery(Boolean(profileQ.data));
  const idFrontUpload = useFileUpload("identity", "doc-identity-front");
  const idBackUpload = useFileUpload("identity", "doc-identity-back");
  const diplomaUpload = useFileUpload("diploma", "doc-diploma");
  const portfolioUpload = useFileUpload("other", "doc-portfolio");

  const setIdentityIds = (front: string, back: string) => {
    draft.patchDocuments({ identityFileIds: [front, back] });
  };

  const identityDocs =
    docsQ.data?.filter((d) => d.doc_type === "identity") ?? [];
  const hasUploadedFiles =
    Boolean(profileQ.data?.photo_file_id) || identityDocs.length !== 0;

  return (
    <div className="flex flex-col gap-4">
      {hasUploadedFiles ? (
        <Card className="space-y-3 p-4">
          <p className="text-sm font-semibold text-ink-primary">{t("uploadedTitle")}</p>
          {profileQ.data?.photo_file_id ? (
            <div className="space-y-1">
              <p className="text-xs text-muted">{t("photo")}</p>
              <StoredFilePreview fileId={profileQ.data.photo_file_id} />
            </div>
          ) : null}
          {identityDocs.map((doc, index) => (
            <StoredFilePreview
              key={doc.file_id}
              fileId={doc.file_id}
              label={
                index === 0 ? t("docCniFront") : index === 1 ? t("docCniBack") : t("docIdentity")
              }
            />
          ))}
        </Card>
      ) : null}
      <ValidatedFileField
        label={t("docCniFront")}
        hint={t("docUploadHint")}
        accept="image/jpeg,image/png,image/webp,application/pdf"
        uploading={idFrontUpload.isUploading}
        progress={idFrontUpload.progress}
        error={idFrontUpload.error}
        onValidateAndSelect={async (file) => {
          validateIdentityDocumentBeforeUpload(file);
          const fileId = await idFrontUpload.uploadFile(file);
          const back = draft.documents.identityFileIds?.[1];
          if (back) setIdentityIds(fileId, back);
          else draft.patchDocuments({ identityFileIds: [fileId] });
        }}
      />
      <ValidatedFileField
        label={t("docCniBack")}
        hint={t("docUploadHint")}
        accept="image/jpeg,image/png,image/webp,application/pdf"
        uploading={idBackUpload.isUploading}
        progress={idBackUpload.progress}
        error={idBackUpload.error}
        onValidateAndSelect={async (file) => {
          validateIdentityDocumentBeforeUpload(file);
          const fileId = await idBackUpload.uploadFile(file);
          const front = draft.documents.identityFileIds?.[0];
          if (front) setIdentityIds(front, fileId);
          else draft.patchDocuments({ identityFileIds: [fileId] });
        }}
      />
      <ValidatedFileField
        label={t("docDiploma")}
        optional
        accept="image/jpeg,image/png,image/webp,application/pdf"
        uploading={diplomaUpload.isUploading}
        progress={diplomaUpload.progress}
        onValidateAndSelect={async (file) => {
          validateIdentityDocumentBeforeUpload(file);
          const fileId = await diplomaUpload.uploadFile(file);
          draft.patchDocuments({
            diplomaFileIds: [...(draft.documents.diplomaFileIds ?? []), fileId],
          });
        }}
      />
      <ValidatedFileField
        label={t("docPortfolio")}
        optional
        accept="image/jpeg,image/png,image/webp,application/pdf"
        uploading={portfolioUpload.isUploading}
        progress={portfolioUpload.progress}
        onValidateAndSelect={async (file) => {
          validateIdentityDocumentBeforeUpload(file);
          const fileId = await portfolioUpload.uploadFile(file);
          draft.patchDocuments({
            portfolioFileIds: [...(draft.documents.portfolioFileIds ?? []), fileId],
          });
        }}
      />
      <Button type="button" loading={loading} onClick={onContinue}>
        {t("continue")}
      </Button>
    </div>
  );
}
