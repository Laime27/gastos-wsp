import type { WAMessage } from "baileys";
import { readIncoming, resolvePhone } from "./incoming.js";

const SELF = { pn: "51900000001:5@s.whatsapp.net", lid: "123456789:5@lid" };

const message = (remoteJid: string, text: string | null, extra: Partial<WAMessage["key"]> = {}): WAMessage => ({
  key: { remoteJid, fromMe: false, id: "msg-1", ...extra },
  message: text === null ? { imageMessage: {} } : { conversation: text },
});

describe("readIncoming", () => {
  it("reads a text from a private chat", () => {
    expect(readIncoming(message("51987654321@s.whatsapp.net", " hola "), SELF, false)).toEqual({
      chatJid: "51987654321@s.whatsapp.net",
      senderJids: ["51987654321@s.whatsapp.net"],
      text: "hola",
    });
  });

  it("ignores groups, status and messages without text", () => {
    expect(readIncoming(message("120363@g.us", "hola"), SELF, false)).toBeNull();
    expect(readIncoming(message("status@broadcast", "hola"), SELF, false)).toBeNull();
    expect(readIncoming(message("51987654321@s.whatsapp.net", null), SELF, false)).toBeNull();
  });

  it("ignores messages sent by the bot owner to other people", () => {
    expect(readIncoming(message("51987654321@s.whatsapp.net", "hola", { fromMe: true }), SELF, true)).toBeNull();
  });

  it("reads the owner's own chat only when self chat is enabled", () => {
    const own = message("51900000001@s.whatsapp.net", "saldo", { fromMe: true });
    expect(readIncoming(own, SELF, false)).toBeNull();
    expect(readIncoming(own, SELF, true)?.senderJids).toEqual([SELF.pn]);
    expect(readIncoming(message("123456789@lid", "saldo", { fromMe: true }), SELF, true)).not.toBeNull();
  });

  it("keeps the alternative phone jid of LID chats", () => {
    const incoming = readIncoming(
      message("999@lid", "hola", { remoteJidAlt: "51987654321@s.whatsapp.net" }),
      SELF,
      false,
    );
    expect(incoming?.senderJids).toEqual(["999@lid", "51987654321@s.whatsapp.net"]);
  });
});

describe("resolvePhone", () => {
  it("prefers the phone jid and strips the device", async () => {
    const lookup = vi.fn();
    expect(await resolvePhone(["999@lid", "51987654321:3@s.whatsapp.net"], lookup)).toBe("51987654321");
    expect(lookup).not.toHaveBeenCalled();
  });

  it("maps a LID to its phone number", async () => {
    const lookup = vi.fn(async () => "51911122233@s.whatsapp.net");
    expect(await resolvePhone(["999@lid"], lookup)).toBe("51911122233");
  });

  it("returns null when the phone is unknown", async () => {
    expect(await resolvePhone(["999@lid"], async () => null)).toBeNull();
  });
});
