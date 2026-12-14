import { cn } from "@/lib/cn";

/** Marque MULTI-TECH — SVG inline, jamais d'image externe. */
export function Logo({
  className,
  size = "md",
  onDark = false,
  variant = "full",
}: {
  className?: string;
  size?: "sm" | "md";
  /** Texte clair sur hero ou barre sombre. */
  onDark?: boolean;
  /** `icon` : pictogramme seul (barre mobile étroite). */
  variant?: "full" | "icon";
}) {
  const box = size === "sm" ? "size-9" : "size-11";
  const text = size === "sm" ? "text-lg" : "text-xl";
  return (
    <div
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="MULTI-TECH"
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-[0.8125rem] bg-brand-strong shadow-[var(--shadow-btn)]",
          box,
        )}
        aria-hidden
      >
        <svg viewBox="0 0 28 28" className="size-6" fill="none">
          <path
            d="M21.4 7.8C20.2 6.6 18.5 6.2 17 6.7L19.1 8.8 17.4 10.5 15.3 8.4C14.8 9.9 15.2 11.6 16.4 12.8C17.4 13.8 18.8 14.2 20.1 13.9L11.2 22.8C10.5 23.5 9.3 23.5 8.6 22.8L7.2 21.4C6.5 20.7 6.5 19.5 7.2 18.8L16.1 9.9"
            stroke="#fff"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M11.6 5.2L6.8 12.2H10.6L9.4 16.8L14.4 9.8H10.6L11.6 5.2Z"
            fill="#fff"
          />
        </svg>
      </span>
      {variant === "full" ? (
        <span className={cn("font-extrabold tracking-tight", text)}>
          <span className={onDark ? "text-white" : "text-trust"}>MULTI</span>
          <span className={onDark ? "text-white" : "text-brand"}>-TECH</span>
        </span>
      ) : null}
    </div>
  );
}
