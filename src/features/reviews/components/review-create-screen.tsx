"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/navigation";
import { Header } from "@/components/ui/header";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { EngagementShell } from "@/components/layout/engagement-shell";
import { ReviewsQueryState } from "@/features/reviews/components/reviews-query-state";
import { StarRatingInput } from "@/features/reviews/components/star-rating-input";
import {
  useCreateReviewMutation,
  useMissionContext,
  useMissionReviewQuery,
} from "@/features/reviews/hooks/use-reviews";
import { reviewCreateSchema } from "@/features/reviews/schemas/review.schema";
import { presignUploadFromFile } from "@/lib/files/presign-upload";

export function ReviewCreateScreen({ missionId }: { missionId: string }) {
  const t = useTranslations("Reviews");
  const router = useRouter();
  const missionQ = useMissionContext(missionId);
  const existingQ = useMissionReviewQuery(missionId);
  const createM = useCreateReviewMutation();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [photoIds, setPhotoIds] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const closed = missionQ.data?.status === "closed";
  const alreadySubmitted = existingQ.data != null;

  async function onPhotos(fileList: FileList | null) {
    if (!fileList?.length) return;
    const next = [...photoIds];
    for (const file of Array.from(fileList).slice(0, 5 - photoIds.length)) {
      const { fileId } = await presignUploadFromFile(file, "other");
      next.push(fileId);
    }
    setPhotoIds(next);
  }

  async function submit() {
    setFormError(null);
    const parsed = reviewCreateSchema.safeParse({
      rating,
      comment: comment.trim() || undefined,
      photoFileIds: photoIds,
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? t("invalid"));
      return;
    }
    if (!closed) {
      setFormError(t("notClosed"));
      return;
    }
    try {
      await createM.mutateAsync({ missionId, values: parsed.data });
      router.push("/demandes");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : t("submitError"));
    }
  }

  return (
    <EngagementShell>
      <Header title={t("createTitle")} subtitle={t("createSubtitle")} />
      <ReviewsQueryState
        isLoading={missionQ.isLoading}
        isError={missionQ.isError}
        onRetry={() => void missionQ.refetch()}
      >
        {!closed ? (
          <ErrorState
            title={t("notClosedTitle")}
            message={t("notClosed")}
            onRetry={() => void missionQ.refetch()}
          />
        ) : alreadySubmitted ? (
          <Card className="mt-6 space-y-2 p-4">
            <p className="font-semibold text-ink-primary">{t("alreadyTitle")}</p>
            <p className="text-sm text-muted">{t("alreadyBody")}</p>
          </Card>
        ) : (
          <form
            className="mt-4 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <StarRatingInput
              label={t("ratingLabel")}
              value={rating}
              onChange={setRating}
              disabled={createM.isPending}
            />
            <Textarea
              id="review-comment"
              label={t("commentLabel")}
              value={comment}
              rows={4}
              disabled={createM.isPending}
              onChange={(e) => setComment(e.target.value)}
              aria-describedby={formError ? "review-error" : undefined}
            />
            <div>
              <label
                htmlFor="review-photos"
                className="text-sm font-semibold text-ink-primary"
              >
                {t("photosLabel")}
              </label>
              <input
                id="review-photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="mt-2 block w-full text-sm"
                disabled={createM.isPending || photoIds.length >= 5}
                onChange={(e) => void onPhotos(e.target.files)}
              />
            </div>
            {formError ? (
              <p id="review-error" className="text-sm text-error" role="alert">
                {formError}
              </p>
            ) : null}
            <Button
              type="submit"
              variant="primary"
              fullWidth
              loading={createM.isPending}
            >
              {t("submit")}
            </Button>
          </form>
        )}
      </ReviewsQueryState>
    </EngagementShell>
  );
}
