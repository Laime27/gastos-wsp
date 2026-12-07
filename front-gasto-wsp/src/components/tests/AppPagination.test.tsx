import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppPagination } from "../AppPagination";

const makePagination = (page: number, totalPages: number) => ({
  page,
  totalPages,
  setPage: vi.fn(),
  next: vi.fn(),
  previous: vi.fn(),
});

describe("AppPagination", () => {
  it("is hidden when there is a single page", () => {
    render(<AppPagination pagination={makePagination(1, 1)} />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("shows the current page and moves forward", async () => {
    const pagination = makePagination(1, 3);
    render(<AppPagination pagination={pagination} />);

    expect(screen.getByText("Página 1 de 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /anterior/i })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: /siguiente/i }));
    expect(pagination.next).toHaveBeenCalled();
  });
});
