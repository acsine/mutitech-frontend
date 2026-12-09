"use client";

import { QuoteComposeScreen } from "@/features/technician-workspace/components/quote-compose-screen";

/** Route dédiée : composition d’un devis pour une demande donnée. */
export function QuoteComposePage({ requestId }: { requestId: string }) {
  return <QuoteComposeScreen requestId={requestId} />;
}