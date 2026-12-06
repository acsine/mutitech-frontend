import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { OtpInput } from "./otp-input";

describe("OtpInput", () => {
  it("accepte un collage de 6 chiffres", () => {
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(<OtpInput value="" onChange={onChange} onComplete={onComplete} />);
    const first = screen.getAllByRole("textbox")[0];
    if (!first) throw new Error("première case OTP absente");
    fireEvent.paste(first, {
      clipboardData: { getData: () => "123456" },
    });
    expect(onChange).toHaveBeenCalledWith("123456");
    expect(onComplete).toHaveBeenCalledWith("123456");
  });

  it("recule au retour arrière sur case vide", () => {
    render(<OtpInput value="1" onChange={vi.fn()} />);
    const inputs = screen.getAllByRole("textbox");
    const second = inputs[1];
    if (!second) throw new Error("deuxième case OTP absente");
    second.focus();
    fireEvent.keyDown(second, { key: "Backspace" });
    expect(document.activeElement).toBe(inputs[0] ?? null);
  });
});
