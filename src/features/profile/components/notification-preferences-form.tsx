"use client";

import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { ErrorState } from "@/components/ui/error-state";
import type { NotificationPreferences } from "@/features/profile/api/parse";
import {
  useNotificationPreferencesQuery,
  usePatchNotificationPreferencesMutation,
} from "@/features/profile/hooks/use-notification-preferences";
import { useToast } from "@/components/ui/toast";

function PreferenceRow({
  id,
  title,
  description,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-3">
      <div>
        <label htmlFor={id} className="text-sm font-semibold text-ink-primary">
          {title}
        </label>
        <p className="mt-0.5 text-xs text-muted">{description}</p>
      </div>
      <Switch
        id={id}
        label={title}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(value) => onChange?.(value)}
      />
    </div>
  );
}

export function NotificationPreferencesForm() {
  const t = useTranslations("Profile");
  const { push } = useToast();
  const query = useNotificationPreferencesQuery();
  const patchMutation = usePatchNotificationPreferencesMutation();

  const patch = (patchValue: Partial<NotificationPreferences>) => {
    void patchMutation
      .mutateAsync({
        push_enabled: patchValue.push_enabled,
        email_enabled: patchValue.email_enabled,
        marketing_enabled: patchValue.marketing_enabled,
      })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : t("prefsError");
        push(message, "error");
      });
  };

  if (query.isLoading) {
    return <Skeleton className="h-48 w-full" />;
  }
  if (query.isError || !query.data) {
    return (
      <ErrorState
        title={t("prefsLoadError")}
        message={t("prefsError")}
        onRetry={() => void query.refetch()}
      />
    );
  }

  const prefs = query.data;

  return (
    <Card className="divide-y divide-hairline">
      <PreferenceRow
        id="push-enabled"
        title={t("pushTitle")}
        description={t("pushDescription")}
        checked={prefs.push_enabled}
        onChange={(value) => patch({ push_enabled: value })}
      />
      <PreferenceRow
        id="email-enabled"
        title={t("emailTitle")}
        description={t("emailDescription")}
        checked={prefs.email_enabled}
        onChange={(value) => patch({ email_enabled: value })}
      />
      <PreferenceRow
        id="marketing-enabled"
        title={t("marketingTitle")}
        description={t("marketingDescription")}
        checked={prefs.marketing_enabled}
        onChange={(value) => patch({ marketing_enabled: value })}
      />
      <PreferenceRow
        id="security-email"
        title={t("securityEmailTitle")}
        description={t("securityEmailDescription")}
        checked
        disabled
      />
    </Card>
  );
}
