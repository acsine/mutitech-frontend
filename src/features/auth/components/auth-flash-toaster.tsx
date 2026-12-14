"use client";

import { useEffect } from "react";
import { consumeAuthFlash } from "@/features/auth/lib/auth-flash";
import { useToast } from "@/components/ui/toast";

/** Affiche les messages en attente après un rechargement post-OTP / connexion. */
export function AuthFlashToaster() {
  const { push } = useToast();

  useEffect(() => {
    const flash = consumeAuthFlash();
    if (flash) push(flash.message, flash.tone);
  }, [push]);

  return null;
}