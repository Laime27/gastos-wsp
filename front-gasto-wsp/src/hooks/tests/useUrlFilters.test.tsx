import { act } from "@testing-library/react";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { useUrlFilters } from "../useUrlFilters";

const KEYS = ["type", "search"] as const;

describe("useUrlFilters", () => {
  it("reads the filters from the URL", () => {
    const { result } = renderHookWithProviders(() => useUrlFilters(KEYS), { route: "/?type=bank" });
    expect(result.current.values).toEqual({ type: "bank", search: "" });
    expect(result.current.hasActive).toBe(true);
  });

  it("updates several filters at once and clears them", () => {
    const { result } = renderHookWithProviders(() => useUrlFilters(KEYS), { route: "/?page=3" });

    act(() => result.current.setValues({ type: "cash", search: "yape" }));
    expect(result.current.values).toEqual({ type: "cash", search: "yape" });

    act(() => result.current.clear());
    expect(result.current.values).toEqual({ type: "", search: "" });
    expect(result.current.hasActive).toBe(false);
  });
});
