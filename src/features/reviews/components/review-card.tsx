"use client";

import { useState } from "react";
import { Flag, MessageSquareReply, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Review } from "@/features/reviews/api/parse";

export function ReviewCard({
  review,
  isTechnician,
  onRespond,
  onReport,
  busy,
}: {
  review: Review;
  isTechnician: boolean;
  onRespond?: (text: string) => Promise<void>;
  onReport?: (reason: string) => Promise<void>;
  busy?: boolean;
}) {
  const t = useTranslations("Reviews");
  const [openRespond, setOpenRespond] = useState(false);
  const [openReport, setOpenReport] = useState(false);
  const [draft, setDraft] = useState("");

  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center gap-2">
        <div className="flex" aria-label={t("ratingAria", { rating: review.rating })}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              className={
                idx < review.rating
                  ? "size-4 fill-brand text-brand-strong"
                  : "size-4 text-muted"
              }
              aria-hidden
            />
          ))}
        </div>
        <time className="ms-auto text-xs text-muted" dateTime={review.created_at}>
          {new Date(review.created_at).toLocaleDateString()}
        </time>
      </div>
      {review.comment ? (
        <p className="text-sm text-ink-primary">{review.comment}</p>
      ) : null}
      {review.technician_response ? (
        <blockquote className="border-s-2 border-trust-soft ps-3 text-sm text-muted">
          <p className="font-semibold text-trust">{t("technicianResponse")}</p>
          <p>{review.technician_response}</p>
        </blockquote>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {isTechnician && !review.technician_response && onRespond ? (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => setOpenRespond((v) => !v)}
          >
            <MessageSquareReply className="size-4" aria-hidden />
            {t("respond")}
          </Button>
        ) : null}
        {onReport ? (
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={() => setOpenReport((v) => !v)}
          >
            <Flag className="size-4" aria-hidden />
            {t("report")}
          </Button>
        ) : null}
      </div>
      {openRespond && onRespond ? (
        <div className="space-y-2">
          <Textarea
            label={t("responsePlaceholder")}
            value={draft}
            rows={3}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t("responsePlaceholder")}
          />
          <Button
            type="button"
            variant="primary"
            loading={busy}
            disabled={busy || draft.trim().length < 5}
            onClick={() =>
              void onRespond(draft.trim()).then(() => setOpenRespond(false))
            }
          >
            {t("submitResponse")}
          </Button>
        </div>
      ) : null}
      {openReport && onReport ? (
        <div className="space-y-2">
          <Textarea
            label={t("reportPlaceholder")}
            value={draft}
            rows={3}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t("reportPlaceholder")}
          />
          <Button
            type="button"
            variant="danger"
            loading={busy}
            disabled={busy || draft.trim().length < 10}
            onClick={() => void onReport(draft.trim()).then(() => setOpenReport(false))}
          >
            {t("submitReport")}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
