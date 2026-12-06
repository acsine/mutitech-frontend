"use client";

import { Phone, MessageCircle } from "lucide-react";
import { clientEnv } from "@/lib/env";
import { Card } from "@/components/ui/card";

type AssistanceCardProps = {
  title: string;
  description: string;
  callLabel: string;
  whatsappLabel: string;
};

/** Carte d'assistance (appel / WhatsApp) pour l'étape OTP. */
export function AssistanceCard({
  title,
  description,
  callLabel,
  whatsappLabel,
}: AssistanceCardProps) {
  const phone = clientEnv.NEXT_PUBLIC_SUPPORT_PHONE.replace(/\s/g, "");
  const wa = clientEnv.NEXT_PUBLIC_SUPPORT_WHATSAPP.replace(/\D/g, "");

  return (
    <Card className="border-dashed bg-brand-surface">
      <h2 className="text-[0.9375rem] font-bold text-ink-primary">{title}</h2>
      <p className="mt-1 text-[0.8125rem] text-muted">{description}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <a
          href={`tel:${phone}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] bg-brand-strong px-4 text-[0.8125rem] font-semibold text-white"
        >
          <Phone className="size-4" aria-hidden />
          {callLabel}
        </a>
        <a
          href={`https://wa.me/${wa}`}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-hairline bg-surface px-4 text-[0.8125rem] font-semibold"
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle className="size-4" aria-hidden />
          {whatsappLabel}
        </a>
      </div>
    </Card>
  );
}
