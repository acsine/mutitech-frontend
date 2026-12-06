import type { ReactNode } from "react";

/** Layout racine requis par next-intl (pas de balise html ici). */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
