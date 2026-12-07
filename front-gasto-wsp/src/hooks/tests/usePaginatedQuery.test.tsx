import { act, waitFor } from "@testing-library/react";
import { renderHookWithProviders } from "@/test/renderWithProviders";
import { paginated } from "@/test/factories";
import { usePaginatedQuery } from "../usePaginatedQuery";

describe("usePaginatedQuery", () => {
  it("loads the first page and moves to the next one", async () => {
    const queryFn = vi.fn((page: number) =>
      Promise.resolve(paginated([`item-${page}`], { page, lastPage: 3, total: 3 })),
    );
    const { result } = renderHookWithProviders(() => usePaginatedQuery({ queryKey: ["items"], queryFn }));

    await waitFor(() => expect(result.current.data.items).toEqual(["item-1"]));
    expect(result.current.pagination.totalPages).toBe(3);

    act(() => result.current.pagination.next());

    await waitFor(() => expect(result.current.data.items).toEqual(["item-2"]));
    expect(result.current.pagination.page).toBe(2);
    expect(queryFn).toHaveBeenLastCalledWith(2);
  });

  it("goes back one page when the current page becomes empty", async () => {
    const queryFn = vi.fn((page: number) =>
      Promise.resolve(page === 2 ? paginated<string>([], { page, lastPage: 1 }) : paginated(["a"])),
    );
    const { result } = renderHookWithProviders(() => usePaginatedQuery({ queryKey: ["items"], queryFn }), {
      route: "/?page=2",
    });

    await waitFor(() => expect(result.current.pagination.page).toBe(1));
    await waitFor(() => expect(result.current.data.items).toEqual(["a"]));
  });

  it("reports an error from the API", async () => {
    const queryFn = vi.fn(() => Promise.reject(new Error("fail")));
    const { result } = renderHookWithProviders(() => usePaginatedQuery<string>({ queryKey: ["items"], queryFn }));

    await waitFor(() => expect(result.current.data.isError).toBe(true));
  });
});
