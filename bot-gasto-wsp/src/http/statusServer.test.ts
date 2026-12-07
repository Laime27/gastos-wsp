import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import type { BotState } from "../whatsapp/WhatsAppBot.js";
import { isValidKey, startStatusServer, type BotController } from "./statusServer.js";

const KEY = "k".repeat(40);

const fakeBot = (): BotController & { logout: ReturnType<typeof vi.fn> } => {
  const state: BotState = { status: "qr", qr: "data:image/png;base64,AAA", phone: null, name: null, updatedAt: "" };
  return { state, logout: vi.fn(async () => undefined) };
};

describe("status server", () => {
  let server: Server;
  let baseUrl: string;
  let bot: ReturnType<typeof fakeBot>;

  beforeEach(async () => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    bot = fakeBot();
    server = startStatusServer(bot, KEY, "127.0.0.1", 0);
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterEach(() => new Promise((resolve) => server.close(resolve)));

  it("rejects requests without the bot key", async () => {
    const response = await fetch(`${baseUrl}/status`);
    expect(response.status).toBe(401);
  });

  it("returns the connection state with the QR", async () => {
    const response = await fetch(`${baseUrl}/status`, { headers: { "X-Bot-Key": KEY } });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: "qr", qr: "data:image/png;base64,AAA" });
  });

  it("logs out the WhatsApp session", async () => {
    const response = await fetch(`${baseUrl}/logout`, { method: "POST", headers: { "X-Bot-Key": KEY } });
    expect(response.status).toBe(200);
    expect(bot.logout).toHaveBeenCalled();
  });

  it("answers 404 for unknown routes", async () => {
    const response = await fetch(`${baseUrl}/nada`, { headers: { "X-Bot-Key": KEY } });
    expect(response.status).toBe(404);
  });
});

describe("isValidKey", () => {
  it("compares the key safely", () => {
    expect(isValidKey(KEY, KEY)).toBe(true);
    expect(isValidKey("otra", KEY)).toBe(false);
    expect(isValidKey(undefined, KEY)).toBe(false);
  });
});
