"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useLogoutMutation } from "@/features/auth/hooks/use-logout";
import { cn } from "@/lib/cn";

type LogoutButtonProps = {
  scope?: "current" | "all";
  variant?: "primary" | "secondary" | "ghost" | "danger";
  className?: string;
  showIcon?: boolean;
};

/** Déconnexion via le BFF auth (accessible partout où l’utilisateur est connecté). */
export function LogoutButton({
  scope = "current",
  variant = "secondary",
  className,
  showIcon = true,
}: LogoutButtonProps) {
  const t = useTranslations("Profile");
  const logout = useLogoutMutation(scope);

  const label = scope === "all" ? t("logoutAll") : t("logout");

  return (
    <Button
      type="button"
      variant={variant}
      className={cn("min-h-11 gap-2", className)}
      loading={logout.isPending}
      disabled={logout.isPending}
      onClick={() => logout.mutateAsync()}
    >
      {showIcon ? <LogOut className="size-4 shrink-0" aria-hidden /> : null}
      {label}
    </Button>
  );
}