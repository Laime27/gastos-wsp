import { ToneBadge, type Tone } from "@/components/ToneBadge";
import type { BotConnectionStatus } from "../types/BotType";

const STATUS: Record<BotConnectionStatus, { tone: Tone; label: string }> = {
  connected: { tone: "success", label: "Conectado" },
  qr: { tone: "warning", label: "Esperando escaneo" },
  connecting: { tone: "info", label: "Conectando..." },
  offline: { tone: "danger", label: "Bot apagado" },
};

export const BotStatusBadge = ({ status }: { status: BotConnectionStatus }) => (
  <ToneBadge tone={STATUS[status].tone}>{STATUS[status].label}</ToneBadge>
);
