import { act, renderHook } from "@testing-library/react";
import { useDebouncedCallback } from "../useDebouncedCallback";

describe("useDebouncedCallback", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("calls the callback once with the last value after the delay", () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(callback, 300));

    act(() => {
      result.current.run("a");
      result.current.run("ab");
    });
    expect(callback).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(300));
    expect(callback).toHaveBeenCalledExactlyOnceWith("ab");
  });

  it("does not call the callback after cancel", () => {
    const callback = vi.fn();
    const { result } = renderHook(() => useDebouncedCallback(callback, 300));

    act(() => {
      result.current.run("a");
      result.current.cancel();
      vi.advanceTimersByTime(300);
    });
    expect(callback).not.toHaveBeenCalled();
  });
});
