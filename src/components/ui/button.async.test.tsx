import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";
import { useNavigationLoadingStore } from "@/lib/navigation/navigation-loading-store";

describe("Button async click", () => {
  beforeEach(() => {
    useNavigationLoadingStore.getState().reset();
  });

  afterEach(() => {
    cleanup();
    useNavigationLoadingStore.getState().reset();
  });

  it("affiche un loader tant que la promesse onClick est en cours", async () => {
    let resolve!: () => void;
    const done = new Promise<void>((r) => {
      resolve = r;
    });

    render(<Button onClick={() => done}>Envoyer</Button>);

    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");

    resolve();
    await waitFor(() =>
      expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy"),
    );
  });

  it("conserve le loader si une navigation démarre pendant le loading", async () => {
    const { rerender } = render(<Button loading>Envoyer</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");

    useNavigationLoadingStore.getState().start();
    rerender(<Button loading={false}>Envoyer</Button>);

    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button")).toBeDisabled();

    useNavigationLoadingStore.getState().reset();
    await waitFor(() =>
      expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy"),
    );
  });

  it("relâche le loader si le busy s’arrête sans navigation (erreur)", async () => {
    const { rerender } = render(<Button loading>Envoyer</Button>);
    rerender(<Button loading={false}>Envoyer</Button>);
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy");
  });

  it("conserve le loader d’un onClick async tant que l’overlay de navigation est actif", async () => {
    render(
      <Button
        onClick={async () => {
          useNavigationLoadingStore.getState().start();
        }}
      >
        Envoyer
      </Button>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Envoyer" }));
    await waitFor(() =>
      expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true"),
    );

    useNavigationLoadingStore.getState().reset();
    await waitFor(() =>
      expect(screen.getByRole("button")).not.toHaveAttribute("aria-busy"),
    );
  });
});
