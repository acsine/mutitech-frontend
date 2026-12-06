"use client";

import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/ui/header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Tag } from "@/components/ui/tag";
import { Link } from "@/navigation";
import { EngagementShell } from "@/components/layout/engagement-shell";
import { ChatQueryState } from "@/features/chat/components/chat-query-state";
import { useMessageThreads } from "@/features/chat/hooks/use-message-threads";

export function MessagesListScreen() {
  const t = useTranslations("Chat");
  const threadsQ = useMessageThreads();

  return (
    <EngagementShell>
      <Header title={t("listTitle")} subtitle={t("listSubtitle")} />
      <ChatQueryState
        isLoading={threadsQ.isLoading}
        isError={threadsQ.isError}
        onRetry={() => void threadsQ.refetch()}
      >
        {threadsQ.threads.length === 0 ? (
          <div className="mt-6">
            <EmptyState title={t("emptyTitle")} description={t("emptyBody")} />
            <div className="mt-3 text-center">
              <Link
                href="/demandes"
                className="text-sm font-semibold text-trust underline"
              >
                {t("emptyCta")}
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-4 space-y-2" aria-label={t("listTitle")}>
            {threadsQ.threads.map((thread) => (
              <li key={thread.conversationId}>
                <Card className="p-0">
                  <Link
                    href={`/messages/${thread.conversationId}`}
                    className="flex min-h-11 items-center gap-3 px-4 py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink-primary">
                        {t("threadLabel", { requestId: thread.requestId.slice(0, 8) })}
                      </p>
                      <p className="text-xs text-muted">
                        {t("missionStatus", { status: thread.missionStatus })}
                      </p>
                    </div>
                    {thread.closed ? (
                      <Tag tone="neutral">{t("readOnlyShort")}</Tag>
                    ) : null}
                    <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden />
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        )}
        {threadsQ.hasNextPage ? (
          <Button
            className="mt-4 w-full"
            variant="secondary"
            loading={threadsQ.isFetching}
            disabled={threadsQ.isFetching}
            onClick={() => void threadsQ.fetchNextPage()}
          >
            {t("loadMore")}
          </Button>
        ) : null}
      </ChatQueryState>
    </EngagementShell>
  );
}
