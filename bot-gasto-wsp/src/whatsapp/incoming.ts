import {
  isJidBroadcast,
  isJidGroup,
  isJidNewsletter,
  isLidUser,
  isPnUser,
  jidNormalizedUser,
  type WAMessage,
} from "baileys";

export interface SelfIdentity {
  pn?: string;
  lid?: string;
}

export interface IncomingMessage {
  chatJid: string;
  senderJids: string[];
  text: string;
}

export const messageText = (message: WAMessage) =>
  message.message?.conversation ??
  message.message?.extendedTextMessage?.text ??
  message.message?.ephemeralMessage?.message?.extendedTextMessage?.text ??
  message.message?.ephemeralMessage?.message?.conversation ??
  null;

const isIgnoredChat = (jid: string) =>
  Boolean(isJidGroup(jid) || isJidBroadcast(jid) || isJidNewsletter(jid));

const sameUser = (jid: string | undefined, other: string | undefined) =>
  Boolean(jid && other && jidNormalizedUser(jid) === jidNormalizedUser(other));

const isSelfChat = (jid: string, self: SelfIdentity) => sameUser(jid, self.pn) || sameUser(jid, self.lid);

export const readIncoming = (message: WAMessage, self: SelfIdentity, selfChat: boolean): IncomingMessage | null => {
  const chatJid = message.key.remoteJid;
  if (!chatJid || isIgnoredChat(chatJid)) return null;

  const text = messageText(message)?.trim();
  if (!text) return null;

  if (message.key.fromMe) {
    if (!selfChat || !isSelfChat(chatJid, self) || !self.pn) return null;
    return { chatJid, senderJids: [self.pn], text };
  }

  const senderJids = [chatJid, message.key.remoteJidAlt].filter((jid): jid is string => Boolean(jid));
  return { chatJid, senderJids, text };
};

export const phoneFromJid = (jid: string) => jidNormalizedUser(jid).split("@")[0]?.replace(/\D/g, "") ?? "";

export const resolvePhone = async (
  senderJids: string[],
  lookupLid: (lid: string) => Promise<string | null>,
) => {
  const pn = senderJids.find((jid) => isPnUser(jid));
  if (pn) return phoneFromJid(pn);

  for (const lid of senderJids.filter((jid) => isLidUser(jid))) {
    const mapped = await lookupLid(lid);
    if (mapped) return phoneFromJid(mapped);
  }
  return null;
};
