import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { tokenStorage } from "@/lib/tokenStorage";
import { renderWithProviders } from "@/test/renderWithProviders";
import { apiUrl, server } from "@/test/server";
import LoginPage from "../pages/LoginPage";

const user = {
  id: "user-1",
  name: "Ana",
  phone: "51987654321",
  email: "ana@example.com",
  isActive: true,
  createdAt: "2026-11-01T10:00:00.000Z",
  updatedAt: "2026-11-01T10:00:00.000Z",
};

const fillForm = async (email: string, password: string) => {
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Contraseña"), password);
  await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));
};

describe("LoginPage", () => {
  it("shows validation messages when the form is empty", async () => {
    renderWithProviders(<LoginPage />, { route: "/login", path: "/login" });
    await userEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(await screen.findByText("El email es obligatorio")).toBeInTheDocument();
    expect(screen.getByText("La contraseña es obligatoria")).toBeInTheDocument();
  });

  it("stores the token and goes to the dashboard after logging in", async () => {
    server.use(
      http.post(apiUrl("/auth/login"), () =>
        HttpResponse.json({ accessToken: "jwt-token", expiresIn: 86400, tokenType: "Bearer", user }),
      ),
    );
    renderWithProviders(<LoginPage />, { route: "/login", path: "/login" });

    await fillForm("ana@example.com", "secreto123");

    await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(/^\/$/));
    expect(tokenStorage.get()).toBe("jwt-token");
  });

  it("shows the API error when the credentials are wrong", async () => {
    server.use(
      http.post(apiUrl("/auth/login"), () =>
        HttpResponse.json({ message: "Email o contraseña incorrectos", statusCode: 401 }, { status: 401 }),
      ),
    );
    renderWithProviders(<LoginPage />, { route: "/login", path: "/login" });

    await fillForm("ana@example.com", "incorrecta");

    expect(await screen.findByText("Email o contraseña incorrectos")).toBeInTheDocument();
    expect(tokenStorage.get()).toBeNull();
  });
});
