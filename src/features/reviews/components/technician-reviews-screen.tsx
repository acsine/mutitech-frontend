"use client";

import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { EngagementShell } from "@/components/layout/engagement-shell";
import { ReviewsQueryState } from "@/features/reviews/components/reviews-query-state";
import { ReviewCard } from "@/features/reviews/components/review-card";
import {
  useReportReviewMutation,
  useRespondReviewMutation,
  useTechnicianReviewsInfinite,
} from "@/features/reviews/hooks/use-reviews";
import { useSessionStore } from "@/features/auth/store/session";

export function TechnicianReviewsScreen() {
  const t = useTranslations("Reviews");
  const userId = useSessionStore((s) => s.user?.id ?? "");
  const listQ = useTechnicianReviewsInfinite(userId);
  const respondM = useRespondReviewMutation();
  const reportM = useReportReviewMutation();
  const items = listQ.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <EngagementShell>
      <Header title={t("technicianTitle")} subtitle={t("technicianSubtitle")} />
      <ReviewsQueryState
        isLoading={listQ.isLoading}
        isError={listQ.isError}
        onRetry={() => void listQ.refetch()}
      >
        {items.length === 0 ? (
          <EmptyState
            title={t("technicianEmptyTitle")}
            description={t("technicianEmptyBody")}
          />
        ) : (
          <ul className="mt-4 space-y-3">
            {items.map((review) => (
              <li key={review.id}>
                <ReviewCard
                  review={review}
                  isTechnician
                  busy={respondM.isPending || reportM.isPending}
                  onRespond={async (response) => {
                    await respondM.mutateAsync({ reviewId: review.id, response });
                  }}
                  onReport={async (reason) => {
                    await reportM.mutateAsync({ reviewId: review.id, reason });
                  }}
                />
              </li>
            ))}
          </ul>
        )}
        {listQ.hasNextPage ? (
          <Button
            className="mt-4 w-full"
            variant="secondary"
            loading={listQ.isFetchingNextPage}
            disabled={listQ.isFetchingNextPage}
            onClick={() => void listQ.fetchNextPage()}
          >
            {t("loadMore")}
          </Button>
        ) : null}
      </ReviewsQueryState>
    </EngagementShell>
  );
}
