import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { StarRatingInput } from "@/features/reviews/components/star-rating-input";

describe("StarRatingInput", () => {
  it("est accessible au clavier", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <StarRatingInput label="Note" value={1} onChange={onChange} />,
    );
    const group = screen.getByRole("radiogroup");
    fireEvent.keyDown(group, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalledWith(2);
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
