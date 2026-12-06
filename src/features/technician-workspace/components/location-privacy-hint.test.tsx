import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LocationPrivacyHint } from "./location-privacy-hint";

describe("LocationPrivacyHint", () => {
  it("masque le message quand la position est révélée", () => {
    const { container } = render(<LocationPrivacyHint obfuscated={false} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("affiche l’avertissement RG quand la position est brouillée", () => {
    render(<LocationPrivacyHint obfuscated />);
    expect(screen.getByText(/Position approximative/i)).toBeInTheDocument();
  });
});
