import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export type ChecklistItem = { id: string; label: string; done: boolean };

export function Checklist({ items }: { items: ChecklistItem[] }) {
  return (
    <ul className="space-y-2 text-[13px]">
      {items.map((item) => (
        <li
          key={item.id}
          className={cn(
            "flex items-start gap-2",
            item.done ? "text-success" : "text-muted",
          )}
        >
          <span
            className={cn(
              "mt-0.5 flex size-5 items-center justify-center rounded-full border",
              item.done ? "border-success bg-success-bg" : "border-hairline",
            )}
          >
            {item.done ? <Check className="size-3" /> : null}
          </span>
          {item.label}
        </li>
      ))}
    </ul>
  );
}
