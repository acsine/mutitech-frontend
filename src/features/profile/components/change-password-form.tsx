"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PasswordInput } from "@/components/ui/password-input";
import { useToast } from "@/components/ui/toast";
import { useProfileQuery } from "@/features/profile/hooks/use-profile-query";
import { useChangePasswordMutation } from "@/features/profile/hooks/use-change-password";
import { buildPasswordRules } from "@/features/profile/lib/password-rules";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/features/profile/schemas/change-password.schema";

export function ChangePasswordForm() {
  const t = useTranslations("Profile");
  const { push } = useToast();
  const profileQuery = useProfileQuery();
  const mutation = useChangePasswordMutation();
  const {
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const currentPassword = watch("currentPassword") ?? "";
  const newPassword = watch("newPassword") ?? "";
  const confirmPassword = watch("confirmPassword") ?? "";
  const rules = buildPasswordRules(newPassword, profileQuery.data?.email);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values);
      push(t("passwordSuccess"), "success");
      reset();
    } catch (error) {
      const message = error instanceof Error ? error.message : t("saveError");
      push(message, "error");
    }
  });

  return (
    <Card>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <PasswordInput
          label={t("currentPassword")}
          value={currentPassword}
          onChange={(value) =>
            setValue("currentPassword", value, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          error={errors.currentPassword?.message}
          autoComplete="current-password"
        />
        <PasswordInput
          label={t("newPassword")}
          value={newPassword}
          onChange={(value) =>
            setValue("newPassword", value, { shouldValidate: true, shouldDirty: true })
          }
          error={errors.newPassword?.message}
          rules={rules}
          autoComplete="new-password"
        />
        <PasswordInput
          label={t("confirmPassword")}
          value={confirmPassword}
          onChange={(value) =>
            setValue("confirmPassword", value, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          error={errors.confirmPassword?.message}
          autoComplete="new-password"
        />
        <Button
          type="submit"
          className="w-full"
          loading={mutation.isPending}
          disabled={mutation.isPending}
        >
          {t("passwordSubmit")}
        </Button>
      </form>
    </Card>
  );
}
