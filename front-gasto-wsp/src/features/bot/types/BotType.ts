export type BotConnectionStatus = "offline" | "connecting" | "qr" | "connected";

export interface BotStatusType {
  status: BotConnectionStatus;
  qr: string | null;
  phone: string | null;
  name: string | null;
  updatedAt: string;
}
