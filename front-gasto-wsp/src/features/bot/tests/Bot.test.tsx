import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { renderWithProviders } from "@/test/renderWithProviders";
import { apiUrl, server } from "@/test/server";
import Bot from "..";
import type { BotStatusType } from "../types/BotType";

const state = (overrides: Partial<BotStatusType> = {}): BotStatusType => ({
  status: "qr",
  qr: "data:image/png;base64,AAAA",
  phone: null,
  name: null,
  updatedAt: "2026-11-23T10:00:00.000Z",
  ...overrides,
});

const mockStatus = (value: BotStatusType) =>
  server.use(http.get(apiUrl("/bot/status"), () => HttpResponse.json(value)));

describe("Bot screen", () => {
  it("shows the QR while the bot waits to be linked", async () => {
    mockStatus(state());
    renderWithProviders(<Bot />);

    const qr = await screen.findByRole("img", { name: "Código QR para vincular WhatsApp" });
    expect(qr).toHaveAttribute("src", "data:image/png;base64,AAAA");
    expect(screen.getByText("Esperando escaneo")).toBeInTheDocument();
  });

  it("shows the linked number when connected", async () => {
    mockStatus(state({ status: "connected", qr: null, phone: "51987654321", name: "Bot Gastos" }));
    renderWithProviders(<Bot />);

    expect(await screen.findByText("El bot está conectado")).toBeInTheDocument();
    expect(screen.getByText(/\+51987654321/)).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("explains how to turn the bot on when it is offline", async () => {
    mockStatus(state({ status: "offline", qr: null }));
    renderWithProviders(<Bot />);

    expect(await screen.findByText("El bot está apagado")).toBeInTheDocument();
    expect(screen.getByText("Bot apagado")).toBeInTheDocument();
  });

  it("shows the API error, for example without permission", async () => {
    server.use(
      http.get(apiUrl("/bot/status"), () =>
        HttpResponse.json({ message: "No tienes permiso para administrar el bot", statusCode: 403 }, { status: 403 }),
      ),
    );
    renderWithProviders(<Bot />);

    expect(await screen.findByText("No tienes permiso para administrar el bot")).toBeInTheDocument();
  });

  it("asks for confirmation before disconnecting", async () => {
    mockStatus(state({ status: "connected", qr: null, phone: "51987654321" }));
    const logout = vi.fn();
    server.use(
      http.post(apiUrl("/bot/logout"), () => {
        logout();
        return HttpResponse.json(state({ status: "connecting", qr: null }));
      }),
    );
    renderWithProviders(<Bot />);

    await userEvent.click(await screen.findByRole("button", { name: "Desconectar" }));
    expect(logout).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Desconectar" }));

    expect(await screen.findByText(/Bot desconectado/)).toBeInTheDocument();
    expect(logout).toHaveBeenCalledOnce();
  });
});
