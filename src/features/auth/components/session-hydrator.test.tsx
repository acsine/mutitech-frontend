import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SessionHydrator } from "./session-hydrator";
import { SESSION_PERSIST_KEY, useSessionStore } from "@/features/auth/store/session";

describe("SessionHydrator", () => {
  beforeEach(() => {
    useSessionStore.getState().clearSession();
    window.localStorage.removeItem(SESSION_PERSIST_KEY);
    vi.restoreAllMocks();
  });

  it("n’appelle pas /refresh sans cookie refresh", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ has_session: false }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<SessionHydrator />);
    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/auth/session");
    expect(fetchMock.mock.calls.some(([url]) => url === "/api/auth/refresh")).toBe(
      false,
    );
  });

  it("appelle /refresh quand un cookie est signalé", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ has_session: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            access_token: "t",
            expires_in: 900,
            user: {
              id: "1",
              email: "a@exemple.com",
              display_name: "A",
              role: "client",
              status: "active",
              verified: true,
              must_change_password: false,
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<SessionHydrator />);
    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    expect(fetchMock.mock.calls[1]?.[0]).toBe("/api/auth/refresh");
  });

  it("ne rappelle pas /refresh si le jeton localStorage est encore valide", async () => {
    useSessionStore.getState().setSession({
      accessToken: "cached-token",
      expiresAt: Date.now() + 600_000,
      user: {
        id: "1",
        email: "a@exemple.com",
        display_name: "A",
        role: "client",
        status: "active",
        verified: true,
        must_change_password: false,
      },
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ has_session: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<SessionHydrator />);
    await vi.waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/auth/session");
  });
});
