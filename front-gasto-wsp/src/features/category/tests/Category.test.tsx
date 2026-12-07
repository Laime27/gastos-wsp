import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { makeCategory, paginated } from "@/test/factories";
import { renderWithProviders } from "@/test/renderWithProviders";
import { apiUrl, server } from "@/test/server";
import Category from "..";

const food = makeCategory();
const salary = makeCategory({ id: 11, name: "Sueldo", type: "income" });

describe("Category screen", () => {
  beforeEach(() => {
    server.use(http.get(apiUrl("/categories"), () => HttpResponse.json(paginated([food, salary]))));
  });

  it("lists categories with their type", async () => {
    renderWithProviders(<Category />);

    expect(await screen.findByText("Comida")).toBeInTheDocument();
    expect(screen.getByText("Sueldo")).toBeInTheDocument();
    expect(screen.getByText("Ingreso")).toBeInTheDocument();
  });

  it("shows the empty state with filters", async () => {
    server.use(http.get(apiUrl("/categories"), () => HttpResponse.json(paginated([]))));
    renderWithProviders(<Category />, { route: "/?type=income" });

    expect(await screen.findByText("No hay categorías con esos filtros")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Limpiar filtros" })).toBeInTheDocument();
  });

  it("edits a category and shows the API error", async () => {
    server.use(
      http.patch(apiUrl("/categories/:id"), () =>
        HttpResponse.json(
          { message: "No se puede cambiar el tipo de una categoría con movimientos", statusCode: 409 },
          { status: 409 },
        ),
      ),
    );
    renderWithProviders(<Category />);

    await userEvent.click(await screen.findByRole("button", { name: "Editar Comida" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByLabelText("Nombre")).toHaveValue("Comida");

    await userEvent.click(within(dialog).getByRole("button", { name: "Guardar" }));
    expect(
      await screen.findByText("No se puede cambiar el tipo de una categoría con movimientos"),
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
