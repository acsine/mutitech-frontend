"use client";

import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { MISSION_TIMELINE_ORDER } from "@/features/client-journey/lib/status";

export function MissionTimeline({ currentStatus }: { currentStatus: string }) {
  const t = useTranslations("ClientJourney.timeline");
  const reduce = useReducedMotion();
  const currentIndex = MISSION_TIMELINE_ORDER.findIndex((s) => s === currentStatus);

  return (
    <ol className="flex flex-col gap-3" aria-label={t("aria")}>
      {MISSION_TIMELINE_ORDER.map((status, index) => {
        const done = currentIndex >= index && currentIndex !== -1;
        const active = currentIndex === index;
        return (
          <motion.li
            key={status}
            initial={reduce ? false : { opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className="flex items-center gap-3"
          >
            <span
              className={
                done
                  ? "flex size-9 items-center justify-center rounded-full bg-success-bg text-success"
                  : active
                    ? "flex size-9 items-center justify-center rounded-full bg-brand-surface text-brand-strong"
                    : "flex size-9 items-center justify-center rounded-full bg-surface text-muted ring-1 ring-hairline"
              }
              aria-hidden
            >
              {done ? <Check className="size-4" /> : index + 1}
            </span>
            <span
              className={
                active ? "font-semibold text-ink-primary" : "text-sm text-muted"
              }
            >
              {t(`status.${status}`)}
            </span>
          </motion.li>
        );
      })}
    </ol>
  );
}
