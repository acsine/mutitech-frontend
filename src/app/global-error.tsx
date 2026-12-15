"use client";

import { useEffect } from "react";

/**
 * Boundary racine (hors layout [locale]) — aucun import CSS ni composant Pages
 * pour éviter les corruptions de module Turbopack en dev (HMR global-error).
 */
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
}) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
    void import("@sentry/nextjs").then((Sentry) => {
      Sentry.captureException(error);
    });
  }, [error]);

  return (
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          fontFamily: "system-ui, sans-serif",
          background: "#f8fafc",
          color: "#0f172a",
        }}
      >
        <main
          style={{
            margin: "0 auto",
            maxWidth: "28rem",
            padding: "2.5rem 1rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>
            Une erreur est survenue
          </h1>
          <p style={{ fontSize: "0.875rem", margin: 0, color: "#64748b" }}>
            Impossible d’afficher cette page. Rechargez l’application.
          </p>
          {process.env.NODE_ENV === "development" && error.message ? (
            <pre
              style={{
                margin: 0,
                maxHeight: "10rem",
                overflow: "auto",
                padding: "0.75rem",
                fontSize: "0.75rem",
                border: "1px solid #e2e8f0",
                borderRadius: "0.5rem",
                background: "#fff",
              }}
            >
              {error.message}
            </pre>
          ) : null}
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              minHeight: "2.75rem",
              padding: "0 1rem",
              fontSize: "0.9375rem",
              fontWeight: 600,
              color: "#fff",
              background: "#c2410c",
              border: "none",
              borderRadius: "0.5rem",
              cursor: "pointer",
            }}
          >
            Recharger
          </button>
        </main>
      </body>
    </html>
  );
}