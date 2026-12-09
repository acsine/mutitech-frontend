"use client";

import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import {
  MISSION_STATUS,
  MISSION_TIMELINE_ORDER,
} from "@/features/client-journey/lib/status";

function timelineIndex(currentStatus: string): number {
  if (currentStatus === MISSION_STATUS.inDispute) {
    return MISSION_TIMELINE_ORDER.indexOf(MISSION_STATUS.completed);
  }
  if (currentStatus === MISSION_STATUS.cancelled) {
    return -1;
  }
  return MISSION_TIMELINE_ORDER.findIndex((s) => s === currentStatus);
}

export function MissionTimeline({ currentStatus }: { currentStatus: string }) {
  const t = useTranslations("ClientJourney.timeline");
  const reduce = useReducedMotion();
  const currentIndex = timelineIndex(currentStatus);

  return (
    <ol className="flex flex-col" aria-label={t("aria")}>
      {MISSION_TIMELINE_ORDER.map((status, index) => {
        const isPast = currentIndex >= 0 && index < currentIndex;
        const isCurrent = currentIndex === index;
        const showCheck =
          isPast ||
          (isCurrent && currentStatus === MISSION_STATUS.accepted);
        const isLast = index === MISSION_TIMELINE_ORDER.length - 1;

        return (
          <motion.li
            key={status}
            initial={reduce ? false : { opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: index * 0.04 }}
            className="flex gap-3"
          >
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  showCheck
                    ? "bg-success-bg text-success"
                    : "bg-canvas text-muted ring-1 ring-hairline",
                )}
                aria-hidden
              >
                {showCheck ? <Check className="size-4" strokeWidth={2.5} /> : index + 1}
              </span>
              {!isLast ? (
                <span
                  className={cn(
                    "my-1 w-px flex-1 min-h-6",
                    isPast ? "bg-success/40" : "bg-hairline",
                  )}
                  aria-hidden
                />
              ) : null}
            </div>
            <p
              className={cn(
                "pb-6 pt-1.5 text-sm leading-snug",
                showCheck || isCurrent ? "font-semibold text-ink-primary" : "text-muted",
              )}
            >
              {t(`status.${status}`)}
            </p>
          </motion.li>
        );
      })}
    </ol>
  );
}