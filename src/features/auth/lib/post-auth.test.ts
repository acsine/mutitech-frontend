import { describe, expect, it } from "vitest";
import { resolvePostAuthPath } from "@/features/auth/lib/post-auth";

describe("resolvePostAuthPath", () => {
  const baseUser = {
    id: "1",
    email: "a@gmail.com",
    display_name: "A",
    role: "client" as const,
    status: "active",
    verified: false,
    must_change_password: false,
  };

  it("redirige les clients vers changement MDP obligatoire", () => {
    expect(
      resolvePostAuthPath({ ...baseUser, must_change_password: true }),
    ).toBe("/profil/securite?obligatoire=1");
  });

  it("redirige les admins vers premiere-connexion", () => {
    expect(
      resolvePostAuthPath({
        ...baseUser,
        role: "admin_principal",
        must_change_password: true,
      }),
    ).toBe("/admin/premiere-connexion");
  });
});