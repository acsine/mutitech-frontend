import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";

describe("Button async click", () => {
  it("affiche un loader tant que la promesse onClick est en cours", async () => {
    let resolve!: () => void;
    const done = new Promise<void>((r) => {
      resolve = r;
    });

    render(
      <Button onClick={() => done}>Envoyer</Button>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");

    resolve();
    await waitFor(() =>
      expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy"),
    );
  });
});