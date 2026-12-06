import { cn } from "@/lib/cn";

export function Avatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- avatar distant contrôlé
    <img
      src={src}
      alt=""
      className={cn("size-11 rounded-full object-cover", className)}
    />
  ) : (
    <span
      className={cn(
        "flex size-11 items-center justify-center rounded-full bg-trust-soft text-sm font-bold text-trust",
        className,
      )}
      aria-hidden
    >
      {initials}
    </span>
  );
}
