"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  createAdminSchema,
  type CreateAdminValues,
} from "@/features/admin-console/schemas/create-admin.schema";
import { useCreateAdminMutation } from "@/features/admin-console/hooks/use-admin-users";
import { AdminPrincipalLayout } from "./admin-layout";

export function AdminsScreen() {
  const t = useTranslations("Admin.admins");
  const mutation = useCreateAdminMutation();
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);

  const form = useForm<CreateAdminValues>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: { role: "admin_moderator" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const res = await mutation.mutateAsync(values);
    setCreatedPassword(res.temporary_password);
    form.reset({ role: "admin_moderator", email: "", display_name: "" });
  });

  return (
    <AdminPrincipalLayout>
      <div className="space-y-4">
        <header>
          <h1 className="text-xl font-bold">{t("title")}</h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </header>

        <Card className="space-y-3 p-4">
          <form className="space-y-3" onSubmit={onSubmit} noValidate>
            <Input
              label={t("email")}
              type="email"
              autoComplete="email"
              value={form.watch("email")}
              onChange={(e) =>
                form.setValue("email", e.target.value, { shouldValidate: true })
              }
              error={form.formState.errors.email?.message}
              required
            />
            <Input
              label={t("displayName")}
              value={form.watch("display_name")}
              onChange={(e) =>
                form.setValue("display_name", e.target.value, { shouldValidate: true })
              }
              error={form.formState.errors.display_name?.message}
              required
            />
            <Select
              label={t("role")}
              value={form.watch("role")}
              onChange={(e) =>
                form.setValue("role", e.target.value as CreateAdminValues["role"], {
                  shouldValidate: true,
                })
              }
            >
              <option value="admin_moderator">{t("roleModerator")}</option>
              <option value="admin_principal">{t("rolePrincipal")}</option>
            </Select>
            <Button type="submit" loading={mutation.isPending} disabled={mutation.isPending}>
              {t("submit")}
            </Button>
          </form>
        </Card>

        {createdPassword ? (
          <Card
            className="border border-warning bg-warning-bg p-4 text-sm"
            role="status"
            aria-live="polite"
          >
            <p className="font-semibold text-warning">{t("tempPasswordTitle")}</p>
            <p className="mt-2 font-mono">{createdPassword}</p>
            <p className="mt-2 text-muted">{t("tempPasswordHint")}</p>
          </Card>
        ) : null}
      </div>
    </AdminPrincipalLayout>
  );
}
