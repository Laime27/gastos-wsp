import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { tokenStorage } from "@/lib/tokenStorage";
import { renderWithProviders } from "@/test/renderWithProviders";
import { apiUrl, server } from "@/test/server";
import Profile from "..";

describe("Profile screen", () => {
  beforeEach(() => tokenStorage.set("jwt-token"));

  it("loads the user data and saves changes without the empty password", async () => {
    let body: Record<string, unknown> | undefined;
    server.use(
      http.patch(apiUrl("/users/me"), async ({ request }) => {
        body = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ ...body, id: "user-1", isActive: true, createdAt: "", updatedAt: "" });
      }),
    );
    renderWithProviders(<Profile />);

    const name = await screen.findByLabelText("Nombre");
    await waitFor(() => expect(name).toHaveValue("Ana Pérez"));
    await userEvent.clear(name);
    await userEvent.type(name, "Ana María");
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Perfil actualizado correctamente")).toBeInTheDocument();
    expect(body).toEqual({ name: "Ana María", phone: "51987654321", email: "ana@example.com" });
  });

  it("logs out after deleting the account", async () => {
    server.use(http.delete(apiUrl("/users/me"), () => new HttpResponse(null, { status: 204 })));
    renderWithProviders(<Profile />);

    await userEvent.click(await screen.findByRole("button", { name: "Eliminar mi cuenta" }));
    await userEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Sí, eliminar" }));

    expect(await screen.findByText("Tu cuenta fue eliminada")).toBeInTheDocument();
    expect(tokenStorage.get()).toBeNull();
  });
});
