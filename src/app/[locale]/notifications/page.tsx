import { Suspense } from "react";
import { NotificationsRedirect } from "@/features/notifications/components/notifications-redirect";
import { Skeleton } from "@/components/ui/skeleton";

export default function NotificationsPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto mt-8 h-24 w-full max-w-lg rounded-card" aria-hidden />}>
      <NotificationsRedirect />
    </Suspense>
  );
}