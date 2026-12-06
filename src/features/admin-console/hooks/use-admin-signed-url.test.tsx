import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { adminKeys } from "@/features/admin-console/api/keys";
import { useAdminSignedFileUrl } from "./use-admin-signed-url";

vi.mock("@/lib/api/client", () => ({
  apiFetch: vi.fn(async () => ({ url: "https://cdn.example/doc" })),
}));

describe("useAdminSignedFileUrl", () => {
  it("recharge l’URL à chaque montage (staleTime 0)", async () => {
    const queryClient = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result, unmount } = renderHook(() => useAdminSignedFileUrl("file-abc"), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    const first = queryClient.getQueryData(adminKeys.signedUrl("file-abc"));
    unmount();
    const { result: second } = renderHook(() => useAdminSignedFileUrl("file-abc"), {
      wrapper,
    });
    await waitFor(() => expect(second.current.isSuccess).toBe(true));
    expect(second.current.data).toEqual(first);
    expect(
      queryClient
        .getQueryCache()
        .find({ queryKey: adminKeys.signedUrl("file-abc") })
        ?.isStale(),
    ).toBe(true);
  });
});
