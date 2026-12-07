import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { makeAccount, makeCategory, makeTransaction, paginated } from "@/test/factories";
import { renderWithProviders } from "@/test/renderWithProviders";
import { apiUrl, server } from "@/test/server";
import Transaction from "..";

const lunch = makeTransaction();
const transfer = makeTransaction({
  id: 101,
  type: "transfer",
  amount: 20000,
  description: "Retiro cajero",
  categoryId: null,
  category: null,
  destinationAccountId: 2,
  destinationAccount: { id: 2, name: "Efectivo" },
});

describe("Transaction screen", () => {
  beforeEach(() => {
    server.use(
      http.get(apiUrl("/transactions"), () => HttpResponse.json(paginated([lunch, transfer]))),
      http.get(apiUrl("/accounts"), () => HttpResponse.json(paginated([makeAccount()]))),
      http.get(apiUrl("/categories"), () => HttpResponse.json(paginated([makeCategory()]))),
    );
  });

  it("lists movements with sign, account and category", async () => {
    renderWithProviders(<Transaction />);

    expect(await screen.findByText("Almuerzo")).toBeInTheDocument();
    expect(screen.getByText(/^-S\/\s?15\.50$/)).toBeInTheDocument();
    expect(screen.getByText("Retiro cajero")).toBeInTheDocument();
    expect(screen.getByText("Entre cuentas")).toBeInTheDocument();
    expect(screen.getByText(/Efectivo/)).toBeInTheDocument();
  });

  it("sends the URL filters to the API", async () => {
    let params: URLSearchParams | undefined;
    server.use(
      http.get(apiUrl("/transactions"), ({ request }) => {
        params = new URL(request.url).searchParams;
        return HttpResponse.json(paginated([]));
      }),
    );
    renderWithProviders(<Transaction />, { route: "/?type=expense&from=2026-11-01" });

    expect(await screen.findByText("No hay movimientos con esos filtros")).toBeInTheDocument();
    expect(params?.get("type")).toBe("expense");
    expect(params?.get("from")).toBeTruthy();
    expect(params?.get("categoryId")).toBeNull();
  });

  it("shows the form errors and switches fields for a transfer", async () => {
    renderWithProviders(<Transaction />);
    await screen.findByText("Almuerzo");

    await userEvent.click(screen.getByRole("button", { name: "Nuevo movimiento" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Guardar" }));

    expect(await within(dialog).findByText("Ingresa un monto válido, ej. 15.50")).toBeInTheDocument();
    expect(within(dialog).getByText("Selecciona la cuenta")).toBeInTheDocument();
    expect(within(dialog).getByText("Selecciona una categoría", { selector: "p" })).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("tab", { name: "Transferencia" }));
    expect(within(dialog).getByText("Cuenta destino")).toBeInTheDocument();
    expect(within(dialog).queryByText("Categoría")).not.toBeInTheDocument();
  });

  it("confirms before deleting a movement", async () => {
    const remove = vi.fn();
    server.use(
      http.delete(apiUrl("/transactions/:id"), ({ params }) => {
        remove(Number(params.id));
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<Transaction />);

    await userEvent.click(await screen.findByRole("button", { name: "Eliminar Almuerzo" }));
    const confirm = screen.getByRole("alertdialog");
    await userEvent.click(within(confirm).getByRole("button", { name: "Eliminar" }));

    expect(await screen.findByText("Movimiento eliminado correctamente")).toBeInTheDocument();
    expect(remove).toHaveBeenCalledWith(lunch.id);
  });
});
