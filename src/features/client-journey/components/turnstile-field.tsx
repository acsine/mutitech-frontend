"use client";

import { useEffect, useId, useRef } from "react";
import { clientEnv } from "@/lib/env";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "error-callback"?: () => void;
          "expired-callback"?: () => void;
        },
      ) => string;
      remove: (widgetId: string) => void;
    };
  }
}

/**
 * Widget Cloudflare Turnstile ; en dev sans clé, applique le jeton de test configuré.
 */
export function TurnstileField({
  value,
  onChange,
  onError,
}: {
  value: string;
  onChange: (token: string) => void;
  onError?: () => void;
}) {
  const containerId = useId();
  const widgetRef = useRef<string | null>(null);
  const onChangeRef = useRef(onChange);
  const onErrorRef = useRef(onError);
  onChangeRef.current = onChange;
  onErrorRef.current = onError;

  const siteKey = clientEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const devToken = clientEnv.NEXT_PUBLIC_AUTH_CAPTCHA_TOKEN;
  const isDevCaptcha = !siteKey || siteKey === "dev";

  useEffect(() => {
    if (!isDevCaptcha) return;
    if (value === devToken) return;
    onChangeRef.current(devToken);
  }, [devToken, isDevCaptcha, value]);

  useEffect(() => {
    if (isDevCaptcha) return;

    const scriptId = "cf-turnstile";
    const existing = document.getElementById(scriptId) as HTMLScriptElement | null;

    const mount = () => {
      const el = document.getElementById(containerId);
      if (!el || !window.turnstile) return;
      widgetRef.current = window.turnstile.render(el, {
        sitekey: siteKey as string,
        callback: (token) => onChangeRef.current(token),
        "error-callback": () => onErrorRef.current?.(),
        "expired-callback": () => onChangeRef.current(""),
      });
    };

    if (existing) {
      mount();
      return () => {
        if (widgetRef.current && window.turnstile) {
          window.turnstile.remove(widgetRef.current);
          widgetRef.current = null;
        }
      };
    }

    const script = document.createElement("script");
    script.id = scriptId;
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = mount;
    document.body.appendChild(script);

    return () => {
      if (widgetRef.current && window.turnstile) {
        window.turnstile.remove(widgetRef.current);
        widgetRef.current = null;
      }
    };
  }, [containerId, isDevCaptcha, siteKey]);

  if (isDevCaptcha) {
    return (
      <p className="text-sm text-muted" role="status">
        {value ? "Vérification anti-robot prête." : "Préparation du captcha…"}
      </p>
    );
  }

  return <div id={containerId} className="min-h-[65px]" aria-live="polite" />;
}