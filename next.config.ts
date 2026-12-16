import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const isProd = process.env.NODE_ENV === "production";
const apiOrigin = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8010";

/** CSP : pas de unsafe-eval en production ; API + cartes via connect-src. */
function buildCsp(): string {
  const turnstileOrigin = "https://challenges.cloudflare.com";
  const scriptSrc = isProd
    ? `script-src 'self' 'unsafe-inline' ${turnstileOrigin}`
    : `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${turnstileOrigin}`;
  const connectSrc = [
    "'self'",
    apiOrigin,
    "http://localhost:8010",
    "http://127.0.0.1:8010",
    "https://api.maptiler.com",
    "https://*.tiles.maplibre.org",
    "https://fcm.googleapis.com",
    "https://*.googleapis.com",
    "https://*.ingest.de.sentry.io",
    "https://*.ingest.sentry.io",
    "https:",
  ].join(" ");
  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src ${connectSrc}`,
    `frame-src 'self' ${turnstileOrigin}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  ...(isProd
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
  { key: "Content-Security-Policy", value: buildCsp() },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      { source: "/auth/login", destination: "/connexion", permanent: true },
      { source: "/auth/register", destination: "/inscription", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

const intlConfig = withNextIntl(nextConfig);

const sentryBuildOptions = {
  org: "thaborsolution",
  project: "multitech-frontend",
  silent: !process.env.CI,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
};

/**
 * `withSentryConfig` injecte le plugin webpack (vendor-chunks Sentry). Après un
 * `next build`, `next dev` réutilise `.next` et exige des fichiers absents
 * (`@sentry+core@…js`). L’init SDK reste dans instrumentation*.ts.
 */
export default isProd
  ? withSentryConfig(intlConfig, sentryBuildOptions)
  : intlConfig;
