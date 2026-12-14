import { z } from "zod";

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  AUTH_REFRESH_COOKIE_NAME: z.string().min(1).default("mt_refresh"),
  API_BASE_URL: z.string().url(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_SUPPORT_PHONE: z.string().min(6).default("+237600000000"),
  NEXT_PUBLIC_SUPPORT_WHATSAPP: z.string().min(6).default("+237600000000"),
  NEXT_PUBLIC_AUTH_CAPTCHA_TOKEN: z.string().min(1).default("dev"),
  NEXT_PUBLIC_FCM_VAPID_KEY: z.string().optional(),
  NEXT_PUBLIC_FCM_API_KEY: z.string().optional(),
  NEXT_PUBLIC_FCM_PROJECT_ID: z.string().optional(),
  NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID: z.string().optional(),
  NEXT_PUBLIC_FCM_APP_ID: z.string().optional(),
  /** Commission plateforme en points de base (1000 = 10 %), aligné backend PAYMENT_COMMISSION_BPS. */
  NEXT_PUBLIC_PAYMENT_COMMISSION_BPS: z.coerce
    .number()
    .int()
    .min(0)
    .max(5000)
    .default(1000),
  NEXT_PUBLIC_PAYMENT_SIMPLE_MODE_ENABLED: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
  NEXT_PUBLIC_PAYMENT_TEST_MODE: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  NEXT_PUBLIC_PAYMENT_TEST_CHARGE_XAF: z.coerce.number().int().min(1).default(100),
  /** Frais SasPay payin estimés (bps), aligné SASPAY_PAYIN_FEE_BPS. */
  NEXT_PUBLIC_PAYIN_FEE_BPS: z.coerce.number().int().min(0).max(5000).default(150),
  NEXT_PUBLIC_PAYIN_FEE_FIXED_XAF: z.coerce.number().int().min(0).default(0),
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().optional(),
});

function readServerEnv() {
  const apiBase =
    process.env.API_BASE_URL ??
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    "http://localhost:8010";
  return serverSchema.parse({
    NODE_ENV: process.env.NODE_ENV,
    AUTH_REFRESH_COOKIE_NAME: process.env.AUTH_REFRESH_COOKIE_NAME,
    API_BASE_URL: apiBase,
  });
}

function readClientEnv() {
  return clientSchema.parse({
    NEXT_PUBLIC_API_BASE_URL:
      process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8010",
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    NEXT_PUBLIC_SUPPORT_PHONE: process.env.NEXT_PUBLIC_SUPPORT_PHONE,
    NEXT_PUBLIC_SUPPORT_WHATSAPP: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP,
    NEXT_PUBLIC_AUTH_CAPTCHA_TOKEN: process.env.NEXT_PUBLIC_AUTH_CAPTCHA_TOKEN,
    NEXT_PUBLIC_FCM_VAPID_KEY: process.env.NEXT_PUBLIC_FCM_VAPID_KEY,
    NEXT_PUBLIC_FCM_API_KEY: process.env.NEXT_PUBLIC_FCM_API_KEY,
    NEXT_PUBLIC_FCM_PROJECT_ID: process.env.NEXT_PUBLIC_FCM_PROJECT_ID,
    NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID:
      process.env.NEXT_PUBLIC_FCM_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FCM_APP_ID: process.env.NEXT_PUBLIC_FCM_APP_ID,
    NEXT_PUBLIC_PAYMENT_COMMISSION_BPS: process.env.NEXT_PUBLIC_PAYMENT_COMMISSION_BPS,
    NEXT_PUBLIC_PAYMENT_SIMPLE_MODE_ENABLED:
      process.env.NEXT_PUBLIC_PAYMENT_SIMPLE_MODE_ENABLED,
    NEXT_PUBLIC_PAYMENT_TEST_MODE: process.env.NEXT_PUBLIC_PAYMENT_TEST_MODE,
    NEXT_PUBLIC_PAYMENT_TEST_CHARGE_XAF: process.env.NEXT_PUBLIC_PAYMENT_TEST_CHARGE_XAF,
    NEXT_PUBLIC_PAYIN_FEE_BPS: process.env.NEXT_PUBLIC_PAYIN_FEE_BPS,
    NEXT_PUBLIC_PAYIN_FEE_FIXED_XAF: process.env.NEXT_PUBLIC_PAYIN_FEE_FIXED_XAF,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  });
}

/** Environnement validé côté serveur (routes, BFF). */
export const serverEnv = readServerEnv();

/** Variables exposées au client. */
export const clientEnv = readClientEnv();
