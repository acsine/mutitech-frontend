import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useUnsavedChanges } from "./use-unsaved-changes";

describe("useUnsavedChanges", () => {
  it("ouvre la confirmation si le formulaire est modifié", () => {
    const action = vi.fn();
    const { result, rerender } = renderHook(({ dirty }) => useUnsavedChanges(dirty), {
      initialProps: { dirty: true },
    });

    act(() => {
      result.current.requestLeave(action);
    });

    expect(result.current.confirmOpen).toBe(true);
    expect(action).not.toHaveBeenCalled();

    act(() => {
      result.current.confirmLeave();
    });
    expect(action).toHaveBeenCalled();

    rerender({ dirty: false });
    act(() => {
      result.current.requestLeave(action);
    });
    expect(action).toHaveBeenCalledTimes(2);
  });
});
