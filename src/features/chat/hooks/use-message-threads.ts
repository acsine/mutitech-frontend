"use client";

import { useInfiniteQuery, useQueries } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/client";
import { chatKeys } from "@/features/chat/api/keys";
import { parseConversation, parseMissionListForChat } from "@/features/chat/api/parse";
import { useSessionStore } from "@/features/auth/store/session";

export type MessageThread = {
  conversationId: string;
  requestId: string;
  missionId: string;
  missionStatus: string;
  closed: boolean;
};

export function useMessageThreads() {
  const role = useSessionStore((s) => s.user?.role ?? "client");

  const missionsQ = useInfiniteQuery({
    queryKey: chatKeys.threads(role),
    initialPageParam: null as string | null,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      params.set("limit", "30");
      if (pageParam) params.set("cursor", pageParam);
      const data = await apiFetch<unknown>(`/api/v1/missions?${params}`);
      return parseMissionListForChat(data);
    },
    getNextPageParam: (last) =>
      last.has_more && last.next_cursor ? last.next_cursor : undefined,
  });

  const missions = missionsQ.data?.pages.flatMap((p) => p.items) ?? [];
  const requestIds = [...new Set(missions.map((m) => m.request_id))];

  const conversationsQ = useQueries({
    queries: requestIds.map((requestId) => ({
      queryKey: chatKeys.conversationByRequest(requestId),
      queryFn: async () => {
        const data = await apiFetch<unknown>(
          `/api/v1/chat/conversations/by-request/${requestId}`,
        );
        return parseConversation(data);
      },
      retry: false,
      staleTime: 60_000,
    })),
  });

  const threads: MessageThread[] = [];
  for (const mission of missions) {
    const index = requestIds.indexOf(mission.request_id);
    const convQ = index >= 0 ? conversationsQ[index] : undefined;
    if (!convQ?.data) continue;
    threads.push({
      conversationId: convQ.data.id,
      requestId: mission.request_id,
      missionId: mission.id,
      missionStatus: mission.status,
      closed: convQ.data.status !== "active",
    });
  }

  return {
    threads,
    isLoading: missionsQ.isLoading,
    isError: missionsQ.isError,
    isFetching: missionsQ.isFetching || conversationsQ.some((q) => q.isLoading),
    hasNextPage: missionsQ.hasNextPage,
    fetchNextPage: missionsQ.fetchNextPage,
    refetch: missionsQ.refetch,
  };
}
