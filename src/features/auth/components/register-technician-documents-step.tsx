"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { ValidatedFileField } from "@/components/ui/validated-file-field";
import {
  validateIdentityDocumentBeforeUpload,
  validateProfilePhotoBeforeUpload,
} from "@/lib/files/validate-upload-file";
import {
  useAuthFlowStore,
  type TechnicianRegistrationFileKey,
} from "@/features/auth/store/auth-flow";

function useObjectUrl(file: File | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setUrl(null);
      return undefined;
    }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
}

export function RegisterTechnicianDocumentsStep() {
  const t = useTranslations("Auth");
  const files = useAuthFlowStore((s) => s.technicianRegistrationFiles);
  const setFile = useAuthFlowStore((s) => s.setTechnicianRegistrationFile);

  const photoPreview = useObjectUrl(files.photo);
  const frontPreview = useObjectUrl(files.identityFront);
  const backPreview = useObjectUrl(files.identityBack);

  const pick =
    (key: TechnicianRegistrationFileKey, validate: (file: File) => void) =>
    async (file: File) => {
      validate(file);
      setFile(key, file);
    };

  return (
    <div className="space-y-5">
      <Card className="border-brand-tint/50 bg-brand-surface/40 p-4 text-sm text-ink-secondary">
        <p>{t("registerDocumentsHint")}</p>
      </Card>

      <ValidatedFileField
        fieldSize="lg"
        label={t("registerPhotoLabel")}
        hint={t("registerPhotoHint")}
        accept="image/jpeg,image/png,image/webp"
        fileName={files.photo?.name}
        previewUrl={photoPreview}
        onValidateAndSelect={pick("photo", validateProfilePhotoBeforeUpload)}
      />

      <ValidatedFileField
        fieldSize="lg"
        label={t("registerCniFrontLabel")}
        accept="image/jpeg,image/png,image/webp,application/pdf"
        fileName={files.identityFront?.name}
        previewUrl={frontPreview}
        pdfSelected={files.identityFront?.type === "application/pdf"}
        onValidateAndSelect={pick("identityFront", validateIdentityDocumentBeforeUpload)}
      />

      <ValidatedFileField
        fieldSize="lg"
        label={t("registerCniBackLabel")}
        accept="image/jpeg,image/png,image/webp,application/pdf"
        fileName={files.identityBack?.name}
        previewUrl={backPreview}
        pdfSelected={files.identityBack?.type === "application/pdf"}
        onValidateAndSelect={pick("identityBack", validateIdentityDocumentBeforeUpload)}
      />
    </div>
  );
}