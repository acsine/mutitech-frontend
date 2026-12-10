import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ErrorState } from "@/components/ui/error-state";

describe("ErrorState", () => {
  it("affiche un loader sur Réessayer tant que la promesse est en cours", async () => {
    let resolve!: () => void;
    const done = new Promise<void>((r) => {
      resolve = r;
    });

    render(
      <ErrorState title="Erreur" message="Échec réseau" onRetry={() => done} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(screen.getByRole("button", { name: "Réessayer" })).toHaveAttribute(
      "aria-busy",
      "true",
    );

    resolve();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Réessayer" })).not.toHaveAttribute(
        "aria-busy",
      ),
    );
  });
});