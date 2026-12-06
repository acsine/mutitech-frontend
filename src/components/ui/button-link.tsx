"use client";

import { useTransition } from "react";
import { useRouter } from "@/navigation";
import { Button, type ButtonProps } from "@/components/ui/button";

/** Bouton de navigation client avec indicateur de chargement pendant la transition de route. */
export function ButtonLink({
  href,
  replace,
  loading,
  disabled,
  ...props
}: Omit<ButtonProps, "onClick"> & {
  href: string;
  replace?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const busy = pending || loading;

  return (
    <Button
      {...props}
      disabled={disabled ?? busy}
      loading={busy}
      onClick={() => {
        startTransition(() => {
          if (replace) router.replace(href);
          else router.push(href);
        });
      }}
    />
  );
}