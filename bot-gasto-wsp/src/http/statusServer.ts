import { createHash, timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { BotState } from "../whatsapp/WhatsAppBot.js";

export interface BotController {
  readonly state: BotState;
  logout(): Promise<void>;
}

const digest = (value: string) => createHash("sha256").update(value).digest();

export const isValidKey = (received: string | string[] | undefined, expected: string) =>
  typeof received === "string" && timingSafeEqual(digest(received), digest(expected));

const send = (response: ServerResponse, status: number, body?: unknown) => {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(body === undefined ? undefined : JSON.stringify(body));
};

export const createStatusHandler =
  (bot: BotController, botKey: string) => async (request: IncomingMessage, response: ServerResponse) => {
    if (!isValidKey(request.headers["x-bot-key"], botKey)) {
      return send(response, 401, { message: "Clave del bot inválida" });
    }

    const route = `${request.method} ${request.url?.split("?")[0]}`;
    if (route === "GET /status") return send(response, 200, bot.state);
    if (route === "POST /logout") {
      await bot.logout();
      return send(response, 200, bot.state);
    }
    return send(response, 404, { message: "Ruta no encontrada" });
  };

export const startStatusServer = (bot: BotController, botKey: string, host: string, port: number) => {
  const handler = createStatusHandler(bot, botKey);
  const server = createServer((request, response) => {
    handler(request, response).catch(() => send(response, 500, { message: "Error interno del bot" }));
  });
  server.listen(port, host, () => console.log(`🌐 Estado del bot en http://${host}:${port}/status`));
  return server;
};
