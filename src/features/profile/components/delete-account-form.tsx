"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PasswordInput } from "@/components/ui/password-input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { useDeleteAccountMutation } from "@/features/profile/hooks/use-delete-account";
import {
  deleteAccountSchema,
  type DeleteAccountValues,
} from "@/features/profile/schemas/delete-account.schema";
import { useRouter } from "@/navigation";

export function DeleteAccountForm() {
  const t = useTranslations("Profile");
  const { push } = useToast();
  const router = useRouter();
  const mutation = useDeleteAccountMutation();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const {
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<DeleteAccountValues>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: "", acknowledge: false },
  });

  const password = watch("password") ?? "";
  const acknowledge = Boolean(watch("acknowledge"));

  const submit = handleSubmit(() => setConfirmOpen(true));

  const confirmDelete = () => {
    const values = deleteAccountSchema.parse({ password, acknowledge });
    void mutation
      .mutateAsync(values)
      .then(() => {
        push(t("deleteSuccess"), "success");
        router.push("/auth/login");
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : t("saveError");
        push(message, "error");
      })
      .finally(() => setConfirmOpen(false));
  };

  return (
    <>
      <Card className="space-y-4 border-error/30 bg-error-bg/40">
        <div className="flex gap-3 text-error">
          <AlertTriangle className="size-5 shrink-0" aria-hidden />
          <p className="text-sm leading-snug">{t("deleteWarning")}</p>
        </div>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <PasswordInput
            label={t("deletePasswordLabel")}
            value={password}
            onChange={(value) =>
              setValue("password", value, { shouldValidate: true, shouldDirty: true })
            }
            error={errors.password?.message}
            autoComplete="current-password"
          />
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-1 size-4"
              checked={acknowledge}
              onChange={(event) =>
                setValue("acknowledge", event.target.checked, { shouldValidate: true })
              }
            />
            <span>{t("deleteAcknowledge")}</span>
          </label>
          {errors.acknowledge ? (
            <p className="text-xs text-error" role="alert">
              {errors.acknowledge.message}
            </p>
          ) : null}
          <Button
            type="submit"
            variant="danger"
            className="w-full"
            loading={mutation.isPending}
            disabled={mutation.isPending}
          >
            {t("deleteSubmit")}
          </Button>
        </form>
      </Card>
      <ConfirmDialog
        open={confirmOpen}
        title={t("deleteConfirmTitle")}
        description={t("deleteConfirmBody")}
        confirmLabel={t("deleteConfirmAction")}
        confirmLoading={mutation.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
