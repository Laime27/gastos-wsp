export const BOT_STATUSES = [
  'offline',
  'connecting',
  'qr',
  'connected',
] as const;
export type BotStatus = (typeof BOT_STATUSES)[number];

export interface BotStatusResponse {
  status: BotStatus;
  qr: string | null;
  phone: string | null;
  name: string | null;
  updatedAt: string;
}

export function offlineStatus(): BotStatusResponse {
  return {
    status: 'offline',
    qr: null,
    phone: null,
    name: null,
    updatedAt: new Date().toISOString(),
  };
}
