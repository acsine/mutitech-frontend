"use client";

import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { AdminQueryState } from "./admin-query-state";
import { useAdminSignedFileUrl } from "@/features/admin-console/hooks/use-admin-signed-url";

/** Visionneuse : URL signée fraîche, jamais conservée au-delà du montage. */
export function SecureDocumentViewer({ fileId }: { fileId: string }) {
  const t = useTranslations("Admin.documents");
  const reducedMotion = useReducedMotion();
  const query = useAdminSignedFileUrl(fileId);

  const isPdf =
    query.data?.url.toLowerCase().includes(".pdf") ||
    query.data?.url.toLowerCase().includes("application%2Fpdf");

  return (
    <AdminQueryState
      isLoading={query.isLoading}
          isFetching={query.isFetching}
      isError={query.isError}
      errorMessage={query.error?.message}
      onRetry={() => query.refetch()}
    >
      {query.data ? (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          className="overflow-hidden rounded-[var(--radius-lg)] border border-hairline bg-surface"
        >
          <p className="border-b border-hairline px-3 py-2 text-xs text-muted">
            {t("expiresHint")}
          </p>
          {isPdf ? (
            <iframe
              title={t("iframeTitle")}
              src={query.data.url}
              className="h-80 w-full"
            />
          ) : (
            <motion.div className="relative mx-auto h-80 w-full max-w-md">
              <Image
                src={query.data.url}
                alt={t("imageAlt")}
                fill
                unoptimized
                className="object-contain"
                sizes="(max-width: 768px) 100vw, 400px"
              />
            </motion.div>
          )}
        </motion.div>
      ) : null}
    </AdminQueryState>
  );
}
