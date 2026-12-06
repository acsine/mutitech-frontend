import type { ReactNode } from "react";
import { Logo } from "@/components/ui/logo";
import { Header } from "@/components/ui/header";
import { SidebarNav, type SidebarItem } from "@/components/ui/sidebar-nav";

export function AdminShell({
  title,
  sidebarItems,
  sidebarFooter,
  children,
}: {
  title: string;
  sidebarItems: SidebarItem[];
  sidebarFooter?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background">
      <Header title={title} action={<Logo size="sm" />} />
      <div className="app-page-inset grid w-full gap-6 py-6 lg:grid-cols-[240px,1fr]">
        <aside className="hidden space-y-4 lg:block">
          <SidebarNav items={sidebarItems} ariaLabel="Administration" />
          {sidebarFooter ? <div className="px-1">{sidebarFooter}</div> : null}
        </aside>
        <div className="w-full min-w-0">{children}</div>
      </div>
    </div>
  );
}
