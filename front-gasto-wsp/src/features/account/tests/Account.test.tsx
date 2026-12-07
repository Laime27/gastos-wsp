import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { makeAccount, paginated } from "@/test/factories";
import { renderWithProviders } from "@/test/renderWithProviders";
import { apiUrl, server } from "@/test/server";
import Account from "..";

const yape = makeAccount();
const bbva = makeAccount({ id: 2, name: "BBVA", type: "bank", balance: 250000 });

const mockList = (items = [yape, bbva]) =>
  server.use(http.get(apiUrl("/accounts"), () => HttpResponse.json(paginated(items))));

describe("Account screen", () => {
  it("shows a skeleton and then the accounts with their balance", async () => {
    server.use(
      http.get(apiUrl("/accounts"), async () => {
        await delay(50);
        return HttpResponse.json(paginated([yape, bbva]));
      }),
    );
    const { container } = renderWithProviders(<Account />);

    expect(container.querySelector("[data-slot=skeleton]")).toBeInTheDocument();
    expect(await screen.findByText("BBVA")).toBeInTheDocument();
    expect(screen.getByText(/134\.50/)).toBeInTheDocument();
    expect(screen.getByText("Banco")).toBeInTheDocument();
  });

  it("shows the empty state", async () => {
    mockList([]);
    renderWithProviders(<Account />);
    expect(await screen.findByText("Aún no tienes cuentas registradas")).toBeInTheDocument();
  });

  it("shows the error state and retries", async () => {
    server.use(http.get(apiUrl("/accounts"), () => HttpResponse.json({ message: "x" }, { status: 500 })));
    renderWithProviders(<Account />);

    expect(await screen.findByText("No se pudo cargar la información")).toBeInTheDocument();
    mockList();
    await userEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("Yape")).toBeInTheDocument();
  });

  it("validates and creates a new account in cents", async () => {
    mockList();
    let body: unknown;
    server.use(
      http.post(apiUrl("/accounts"), async ({ request }) => {
        body = await request.json();
        return HttpResponse.json(makeAccount({ name: "Efectivo", type: "wallet" }), { status: 201 });
      }),
    );
    renderWithProviders(<Account />);
    await screen.findByText("Yape");

    await userEvent.click(screen.getByRole("button", { name: "Nueva cuenta" }));
    const dialog = screen.getByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Guardar" }));
    expect(await within(dialog).findByText("El nombre es obligatorio")).toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText("Nombre"), "Efectivo");
    const balance = within(dialog).getByLabelText("Saldo inicial");
    await userEvent.clear(balance);
    await userEvent.type(balance, "80.5");
    await userEvent.click(within(dialog).getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("Cuenta creada correctamente")).toBeInTheDocument();
    expect(body).toEqual({ name: "Efectivo", type: "wallet", initialBalance: 8050, isActive: true });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("asks for confirmation before deleting", async () => {
    mockList();
    const remove = vi.fn();
    server.use(
      http.delete(apiUrl("/accounts/:id"), ({ params }) => {
        remove(Number(params.id));
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<Account />);

    await userEvent.click(await screen.findByRole("button", { name: "Eliminar Yape" }));
    const confirm = screen.getByRole("alertdialog");
    expect(within(confirm).getByText(/"Yape"/)).toBeInTheDocument();
    expect(remove).not.toHaveBeenCalled();

    await userEvent.click(within(confirm).getByRole("button", { name: "Eliminar" }));
    expect(await screen.findByText("Cuenta eliminada correctamente")).toBeInTheDocument();
    expect(remove).toHaveBeenCalledWith(yape.id);
  });

  it("sends the search to the API after typing", async () => {
    const searches: (string | null)[] = [];
    server.use(
      http.get(apiUrl("/accounts"), ({ request }) => {
        searches.push(new URL(request.url).searchParams.get("search"));
        return HttpResponse.json(paginated([yape]));
      }),
    );
    renderWithProviders(<Account />);
    await screen.findByText("Yape");

    await userEvent.type(screen.getByRole("searchbox", { name: "Buscar cuenta" }), "ya");

    await waitFor(() => expect(searches).toContain("ya"));
    expect(screen.getByTestId("location")).toHaveTextContent("search=ya");
  });
});
