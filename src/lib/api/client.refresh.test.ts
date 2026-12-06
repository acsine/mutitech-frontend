import { describe, expect, it, vi, beforeEach } from "vitest";
import { apiFetch } from "./client";
import { useSessionStore } from "@/features/auth/store/session";

describe("refresh sur 401", () => {
  beforeEach(() => {
    useSessionStore.getState().clearSession();
    vi.stubGlobal("fetch", vi.fn());
  });

  it("tente un refresh puis réessaie une fois", async () => {
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(
        new Response(null, {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            access_token: "new",
            expires_in: 900,
            user: {
              id: "1",
              email: "a@gmail.com",
              display_name: "A",
              role: "client",
              status: "active",
              verified: true,
              must_change_password: false,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    const result = await apiFetch<{ ok: boolean }>("/api/v1/test", { method: "GET" });
    expect(result.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
