import { ChevronRight } from "lucide-react";
import { Link } from "@/navigation";
import { cn } from "@/lib/cn";

export type BreadcrumbItem = {
  href?: string;
  label: string;
};

/** Fil d’Ariane accessible — dernier segment = page courante (non cliquable). */
export function Breadcrumbs({
  items,
  ariaLabel,
  className,
}: {
  items: BreadcrumbItem[];
  ariaLabel: string;
  className?: string;
}) {
  if (items.length < 2) {
    return null;
  }

  return (
    <nav className={cn("w-full", className)} aria-label={ariaLabel}>
      <ol className="flex flex-wrap items-center gap-1 text-[0.8125rem] leading-snug">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1">
              {index > 0 ? (
                <ChevronRight
                  className="size-3.5 shrink-0 text-muted"
                  aria-hidden
                />
              ) : null}
              <CrumbCell item={item} isLast={isLast} />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function CrumbCell({ item, isLast }: { item: BreadcrumbItem; isLast: boolean }) {
  if (isLast || !item.href) {
    return (
      <span
        className="truncate font-semibold text-ink-primary"
        aria-current="page"
      >
        {item.label}
      </span>
    );
  }

  return (
    <Link
      href={item.href}
      className="truncate text-trust underline-offset-2 hover:underline"
    >
      {item.label}
    </Link>
  );
}