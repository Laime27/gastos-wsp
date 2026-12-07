import { rm } from "node:fs/promises";
import makeWASocket, {
  DisconnectReason,
  fetchLatestBaileysVersion,
  useMultiFileAuthState,
  type ConnectionState,
  type WAMessage,
  type WASocket,
} from "baileys";
import type { Logger } from "pino";
import QRCode from "qrcode";
import qrcodeTerminal from "qrcode-terminal";
import type { MessageHandler } from "../core/MessageHandler.js";
import { phoneFromJid, readIncoming, resolvePhone, type SelfIdentity } from "./incoming.js";

const RECONNECT_DELAY_MS = 3_000;
const SENT_IDS_LIMIT = 500;

export type BotStatus = "connecting" | "qr" | "connected";

export interface BotState {
  status: BotStatus;
  qr: string | null;
  phone: string | null;
  name: string | null;
  updatedAt: string;
}

export interface WhatsAppOptions {
  authDir: string;
  selfChat: boolean;
  allowedPhones: string[];
  logger: Logger;
  handleMessage: MessageHandler;
}

const statusCode = (error: unknown) => (error as { output?: { statusCode?: number } } | undefined)?.output?.statusCode;

export class WhatsAppBot {
  private socket: WASocket | null = null;
  private readonly sentIds: string[] = [];
  private current: BotState = { status: "connecting", qr: null, phone: null, name: null, updatedAt: new Date().toISOString() };

  constructor(private readonly options: WhatsAppOptions) {}

  get state(): BotState {
    return this.current;
  }

  async start() {
    this.setState({ status: "connecting", qr: null });
    const { state, saveCreds } = await useMultiFileAuthState(this.options.authDir);
    const { version } = await fetchLatestBaileysVersion();

    const socket = makeWASocket({
      auth: state,
      version,
      logger: this.options.logger.child({ module: "baileys" }),
      markOnlineOnConnect: false,
      syncFullHistory: false,
    });
    this.socket = socket;

    socket.ev.on("creds.update", saveCreds);
    socket.ev.on("connection.update", (update) => void this.onConnectionUpdate(socket, update));
    socket.ev.on("messages.upsert", async ({ messages, type }) => {
      if (type !== "notify") return;
      for (const message of messages) {
        try {
          await this.handleIncoming(socket, message);
        } catch (error) {
          this.options.logger.error({ err: error }, "No se pudo procesar el mensaje");
        }
      }
    });
  }

  async logout() {
    if (!this.socket || this.current.status !== "connected") return;
    await this.socket.logout("Desconectado desde la web");
  }

  private setState(changes: Partial<BotState>) {
    this.current = { ...this.current, ...changes, updatedAt: new Date().toISOString() };
  }

  private async onConnectionUpdate(socket: WASocket, { connection, lastDisconnect, qr }: Partial<ConnectionState>) {
    if (socket !== this.socket) return;

    if (qr) {
      this.setState({ status: "qr", qr: await QRCode.toDataURL(qr, { margin: 1, width: 320 }), phone: null, name: null });
      console.log("\nEscanea el QR desde la web (Conectar bot) o aquí, en WhatsApp > Dispositivos vinculados:\n");
      qrcodeTerminal.generate(qr, { small: true });
    }

    if (connection === "open") {
      const phone = socket.user?.id ? phoneFromJid(socket.user.id) : null;
      this.setState({ status: "connected", qr: null, phone, name: socket.user?.name ?? null });
      console.log(`✅ Bot conectado como ${phone ?? "?"}`);
    }

    if (connection !== "close") return;
    this.socket = null;
    this.setState({ status: "connecting", qr: null });

    if (statusCode(lastDisconnect?.error) === DisconnectReason.loggedOut) {
      console.warn("🔌 Sesión de WhatsApp cerrada. Generando un QR nuevo...");
      await rm(this.options.authDir, { recursive: true, force: true });
      this.setState({ phone: null, name: null });
    } else {
      console.warn("⚠️ Conexión perdida, reconectando...");
    }
    setTimeout(() => void this.start(), RECONNECT_DELAY_MS);
  }

  private self(socket: WASocket): SelfIdentity {
    return { pn: socket.user?.id, lid: socket.user?.lid };
  }

  private isAllowed(phone: string) {
    return this.options.allowedPhones.length === 0 || this.options.allowedPhones.includes(phone);
  }

  private remember(id: string | null | undefined) {
    if (!id) return;
    this.sentIds.push(id);
    if (this.sentIds.length > SENT_IDS_LIMIT) this.sentIds.shift();
  }

  private async handleIncoming(socket: WASocket, message: WAMessage) {
    if (message.key.id && this.sentIds.includes(message.key.id)) return;
    const incoming = readIncoming(message, this.self(socket), this.options.selfChat);
    if (!incoming) return;

    const phone = await resolvePhone(incoming.senderJids, (lid) => socket.signalRepository.lidMapping.getPNForLID(lid));
    if (!phone) {
      console.warn(`🙈 Mensaje ignorado: no pude saber el número de ${incoming.senderJids.join(", ")}`);
      return;
    }
    if (!this.isAllowed(phone)) {
      console.warn(`🙈 Mensaje de ${phone} ignorado: no está en ALLOWED_PHONES`);
      return;
    }
    console.log(`📩 ${phone}: ${incoming.text}`);

    const answer = await this.options.handleMessage(phone, incoming.text);
    if (!answer) return;

    await socket.readMessages([message.key]);
    const sent = await socket.sendMessage(incoming.chatJid, { text: answer }, { quoted: message });
    this.remember(sent?.key.id);
  }
}
