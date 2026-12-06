"use client";

import { ChevronLeft } from "lucide-react";
import { Link } from "@/navigation";

export function ProfileBackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 text-sm font-semibold text-trust"
    >
      <ChevronLeft className="size-4" aria-hidden />
      <span>{label}</span>
    </Link>
  );
}
