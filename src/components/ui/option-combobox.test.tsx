import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OptionCombobox } from "@/components/ui/option-combobox";

describe("OptionCombobox", () => {
  it("appelle onValueChange à la sélection", () => {
    const onChange = vi.fn();

    render(
      <OptionCombobox
        label="Ville"
        items={[
          { value: "douala", label: "Douala" },
          { value: "yaounde", label: "Yaoundé" },
        ]}
        value=""
        onValueChange={onChange}
        placeholder="Choisir"
        searchPlaceholder="Rechercher"
        emptySearchText="Rien"
      />,
    );

    fireEvent.click(screen.getByRole("combobox", { name: /ville/i }));
    fireEvent.click(screen.getByText("Douala"));
    expect(onChange).toHaveBeenCalledWith("douala");
  });
});