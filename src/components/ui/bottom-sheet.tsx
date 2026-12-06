"use client";

import type { ReactNode } from "react";

export function BottomSheet({
  open,
  title,
  children,
  onClose,
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40">
      <button type="button" className="flex-1" aria-label="Fermer" onClick={onClose} />
      <section
        className="max-h-[85dvh] rounded-t-[var(--radius-xl)] border border-hairline bg-surface p-4 shadow-[var(--shadow-1)]"
        aria-labelledby="sheet-title"
      >
        <h2 id="sheet-title" className="text-base font-bold">
          {title}
        </h2>
        <div className="mt-4 overflow-y-auto pb-6">{children}</div>
      </section>
    </div>
  );
}
