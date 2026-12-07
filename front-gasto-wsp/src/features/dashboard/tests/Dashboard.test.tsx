import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { tokenStorage } from "@/lib/tokenStorage";
import { makeAccount, makeTransaction, paginated } from "@/test/factories";
import { renderWithProviders } from "@/test/renderWithProviders";
import { apiUrl, server } from "@/test/server";
import Dashboard from "..";
import { totalBalance } from "../utils/DashboardSummary";

describe("totalBalance", () => {
  it("adds only active accounts", () => {
    const accounts = [
      makeAccount({ balance: 1000 }),
      makeAccount({ balance: -250 }),
      makeAccount({ balance: 9999, isActive: false }),
    ];
    expect(totalBalance(accounts)).toBe(750);
  });
});

describe("Dashboard screen", () => {
  it("greets the user and shows balances and recent movements", async () => {
    tokenStorage.set("jwt-token");
    server.use(
      http.get(apiUrl("/accounts"), () =>
        HttpResponse.json(paginated([makeAccount({ balance: 13450 }), makeAccount({ id: 2, name: "BBVA", balance: 6550 })])),
      ),
      http.get(apiUrl("/transactions"), () => HttpResponse.json(paginated([makeTransaction()]))),
    );
    renderWithProviders(<Dashboard />);

    expect(await screen.findByText("Hola, Ana Pérez")).toBeInTheDocument();
    expect(await screen.findByText(/S\/\s?200\.00/)).toBeInTheDocument();
    expect(screen.getByText("BBVA")).toBeInTheDocument();
    expect(screen.getByText("Almuerzo")).toBeInTheDocument();
  });

  it("shows the empty states", async () => {
    server.use(
      http.get(apiUrl("/accounts"), () => HttpResponse.json(paginated([]))),
      http.get(apiUrl("/transactions"), () => HttpResponse.json(paginated([]))),
    );
    renderWithProviders(<Dashboard />);

    expect(await screen.findByText("Aún no tienes cuentas activas")).toBeInTheDocument();
    expect(await screen.findByText(/Aún no registras movimientos/)).toBeInTheDocument();
  });
});
