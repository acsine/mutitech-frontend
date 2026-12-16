/** Tailles des champs de formulaire partagées (Input, Select, etc.). */
export type FieldSize = "default" | "md" | "lg";

export function fieldWrapperClass(size: FieldSize): string {
  if (size === "lg") return "min-w-0 w-full space-y-2";
  if (size === "md") return "min-w-0 w-full space-y-2";
  return "min-w-0 w-full space-y-1.5";
}

export function fieldLabelClass(size: FieldSize): string {
  if (size === "lg") {
    return "text-[0.9375rem] font-semibold text-ink-primary sm:text-base";
  }
  if (size === "md") {
    return "text-[0.875rem] font-semibold text-ink-primary sm:text-[0.9375rem]";
  }
  return "text-[13px] font-semibold text-ink-primary";
}

export function fieldControlClass(size: FieldSize): string {
  if (size === "lg") {
    return "min-h-[3.75rem] h-[3.75rem] px-4 text-base text-ink-primary sm:text-[1.0625rem]";
  }
  if (size === "md") {
    return "min-h-14 h-14 px-4 text-[0.9375rem] text-ink-primary sm:text-base";
  }
  return "h-[52px] px-3.5 text-[15px] text-ink-primary";
}

export function fieldErrorClass(size: FieldSize): string {
  if (size === "default") return "text-[12px] text-error";
  return "text-[0.8125rem] text-error";
}

export function fieldHintClass(size: FieldSize): string {
  if (size === "default") return "text-[12px] text-muted";
  return "text-[0.8125rem] text-muted";
}