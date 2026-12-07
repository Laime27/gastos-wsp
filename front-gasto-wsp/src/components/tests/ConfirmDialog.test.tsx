import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmDialog } from "../ConfirmDialog";

describe("ConfirmDialog", () => {
  it("confirms and cancels", async () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog open title="Eliminar cuenta" description="¿Seguro?" onConfirm={onConfirm} onCancel={onCancel} />,
    );

    expect(screen.getByRole("alertdialog", { name: "Eliminar cuenta" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(onConfirm).toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancel).toHaveBeenCalled();
  });

  it("shows the pending state", () => {
    render(<ConfirmDialog open isPending title="Eliminar" description="x" onConfirm={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Eliminando..." })).toBeDisabled();
  });
});
