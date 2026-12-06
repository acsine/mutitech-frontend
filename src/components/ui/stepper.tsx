import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

function StepBadge({
  done,
  current,
  index,
  large,
}: {
  done: boolean;
  current: boolean;
  index: number;
  large?: boolean;
}) {
  return (
    <span
      className={cn(
        "relative z-10 flex shrink-0 items-center justify-center rounded-full font-bold",
        large
          ? "size-9 text-sm sm:size-10 sm:text-base"
          : "size-7 text-[11px] lg:size-8 lg:text-xs",
        done && "bg-success text-white",
        current && "bg-brand-strong text-white",
        !done && !current && "border border-hairline bg-surface text-muted",
      )}
    >
      {done ? (
        <Check className={large ? "size-4 sm:size-5" : "size-3.5 lg:size-4"} aria-hidden />
      ) : (
        index + 1
      )}
    </span>
  );
}

/** Indicateur d’étapes : horizontal (défaut) ou colonne pour panneaux latéraux desktop. */
export function Stepper({
  steps,
  currentIndex,
  layout = "horizontal",
  variant = "spread",
  fieldSize = "default",
}: {
  steps: string[];
  currentIndex: number;
  layout?: "horizontal" | "vertical";
  /** spread : étapes sur toute la largeur ; centered : groupe compact au centre. */
  variant?: "spread" | "centered";
  fieldSize?: "default" | "lg";
}) {
  const large = fieldSize === "lg";
  if (layout === "vertical") {
    return (
      <ol className="flex w-full flex-col">
        {steps.map((label, index) => {
          const done = index < currentIndex;
          const current = index === currentIndex;
          return (
            <li key={label} className="flex gap-3 pb-6 last:pb-0">
              <div className="relative flex flex-col items-center">
                <StepBadge done={done} current={current} index={index} large={large} />
                {index < steps.length - 1 ? (
                  <span
                    className="absolute top-8 bottom-0 w-px -translate-x-1/2 bg-hairline"
                    aria-hidden
                  />
                ) : null}
              </div>
              <div className="min-w-0 pt-0.5">
                <p
                  className={cn(
                    "text-sm font-semibold",
                    current ? "text-ink-primary" : "text-muted",
                  )}
                >
                  {label}
                </p>
                {current ? (
                  <p className="mt-0.5 text-xs text-muted">
                    {index + 1} / {steps.length}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  const centered = variant === "centered";

  return (
    <ol
      className={cn(
        "flex w-full items-center",
        centered ? "justify-center gap-2 sm:gap-3" : "gap-2",
      )}
    >
      {steps.map((label, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        return (
          <li
            key={label}
            className={cn(
              "flex items-center gap-2",
              !centered && "min-w-0 flex-1",
            )}
          >
            <StepBadge done={done} current={current} index={index} large={large} />
            <span
              className={cn(
                "min-w-0 font-semibold",
                large ? "text-xs sm:text-sm" : "text-[11px] sm:text-[12px]",
                centered
                  ? "max-w-[4.5rem] truncate sm:max-w-none sm:whitespace-nowrap"
                  : large
                    ? "truncate text-[10px] leading-tight sm:text-sm"
                    : "hidden sm:inline",
              )}
            >
              {label}
            </span>
            {index < steps.length - 1 ? (
              <span
                className={cn(
                  "h-px bg-hairline",
                  centered ? (large ? "w-4 sm:w-6" : "w-3 sm:w-5") : "min-w-2 flex-1",
                )}
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
