import type { ReactNode } from "react";
import { TechnicianShell } from "@/features/technician-workspace";

export default function TechnicienLayout({ children }: { children: ReactNode }) {
  return <TechnicianShell>{children}</TechnicianShell>;
}
