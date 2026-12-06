import { render } from "@testing-library/react";
import { axe } from "vitest-axe";
import { Button } from "@/components/ui/button";
import { describe, expect, it } from "vitest";

describe("Button", () => {
  it("n'a pas de violations axe sur le variant primary", async () => {
    const { container } = render(<Button>Se connecter</Button>);
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
