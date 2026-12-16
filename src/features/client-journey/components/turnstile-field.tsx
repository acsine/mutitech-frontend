"use client";

import { useEffect, useRef, useState } from "react";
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

const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetRef = useRef<string | null>(null);
  const onChangeRef = useRef(onChange);
  const onErrorRef = useRef(onError);
  onChangeRef.current = onChange;
  onErrorRef.current = onError;

  const siteKey = clientEnv.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();
  const devToken = clientEnv.NEXT_PUBLIC_AUTH_CAPTCHA_TOKEN;
  const isDevCaptcha = !siteKey || siteKey === "dev";
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isDevCaptcha) return;
    if (value === devToken) return;
    onChangeRef.current(devToken);
  }, [devToken, isDevCaptcha, value]);

  useEffect(() => {
    if (isDevCaptcha || !siteKey) return;

    let cancelled = false;
    const scriptId = "cf-turnstile";

    const mount = () => {
      const el = containerRef.current;
      if (cancelled || !el || !window.turnstile || widgetRef.current) return;
      el.replaceChildren();
      widgetRef.current = window.turnstile.render(el, {
        sitekey: siteKey,
        callback: (token) => {
          setLoadError(null);
          onChangeRef.current(token);
        },
        "error-callback": () => {
          setLoadError("Impossible de valider le captcha. Rechargez la page.");
          onErrorRef.current?.();
        },
        "expired-callback": () => onChangeRef.current(""),
      });
    };

    const ensureScript = (): Promise<void> =>
      new Promise((resolve, reject) => {
        if (window.turnstile) {
          resolve();
          return;
        }
        const existing = document.getElementById(scriptId) as HTMLScriptElement | null;
        if (existing) {
          existing.addEventListener("load", () => resolve(), { once: true });
          existing.addEventListener("error", () => reject(new Error("script")), { once: true });
          return;
        }
        const script = document.createElement("script");
        script.id = scriptId;
        script.src = TURNSTILE_SCRIPT_SRC;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("script"));
        document.body.appendChild(script);
      });

    ensureScript()
      .then(() => {
        if (!cancelled) mount();
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(
            "Le captcha Cloudflare est bloqué (réseau ou sécurité). Autorisez challenges.cloudflare.com puis rechargez.",
          );
          onErrorRef.current?.();
        }
      });

    return () => {
      cancelled = true;
      if (widgetRef.current && window.turnstile) {
        window.turnstile.remove(widgetRef.current);
        widgetRef.current = null;
      }
    };
  }, [isDevCaptcha, siteKey]);

  if (isDevCaptcha) {
    return (
      <p className="text-sm text-muted" role="status">
        {value ? "Vérification anti-robot prête." : "Préparation du captcha…"}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-ink-primary">Vérification anti-robot</p>
      <div
        ref={containerRef}
        className="min-h-[65px]"
        aria-live="polite"
        aria-label="Captcha Cloudflare"
      />
      {loadError ? (
        <p className="text-sm text-error" role="alert">
          {loadError}
        </p>
      ) : null}
    </div>
  );
}
