"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/navigation";
import { useSessionStore } from "@/features/auth/store/session";
import { homePathForRole } from "@/features/auth/lib/roles";
import { stashPendingNotificationId } from "@/features/notifications/lib/open-notifications-event";
import { Skeleton } from "@/components/ui/skeleton";

/** Ancienne route /notifications → espace métier + ouverture cloche si ?id=. */
export function NotificationsRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useSessionStore((s) => s.user);

  useEffect(() => {
    const notificationId = searchParams.get("id");
    if (notificationId) stashPendingNotificationId(notificationId);

    const target = user?.role ? homePathForRole(user.role) : "/accueil";
    router.replace(target);
  }, [router, searchParams, user?.role]);

  return <Skeleton className="mx-auto mt-8 h-24 w-full max-w-lg rounded-card" aria-hidden />;
}