"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import { MustChangePasswordGate } from "@/features/auth/components/must-change-password-gate";
import { SessionHydrator } from "@/features/auth/components/session-hydrator";
import { FcmBootstrap, NotificationSseBootstrap } from "@/features/notifications";
import { NavigationLoadingOverlay } from "@/components/layout/navigation-loading-overlay";

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (count, error) => {
              if (error instanceof Error && error.message.includes("Délai")) {
                return count < 1;
              }
              return false;
            },
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <SessionHydrator />
        <MustChangePasswordGate />
        <FcmBootstrap />
        <NotificationSseBootstrap />
        <NavigationLoadingOverlay />
        {children}
      </ToastProvider>
    </QueryClientProvider>
  );
}
