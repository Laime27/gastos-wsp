import type { Account, Transaction, TransactionKind } from "../api/types.js";
import { formatLongDate, formatShortDate } from "./dates.js";
import { formatMoney } from "./money.js";

const TITLES: Record<TransactionKind, string> = {
  expense: "✅ Gasto registrado",
  income: "✅ Ingreso registrado",
  transfer: "✅ Transferencia registrada",
};

const SIGNS: Record<TransactionKind, string> = { expense: "-", income: "+", transfer: "↔ " };

const accountRoute = (transaction: Transaction) =>
  transaction.type === "transfer"
    ? `${transaction.account?.name ?? "?"} → ${transaction.destinationAccount?.name ?? "?"}`
    : (transaction.account?.name ?? "?");

export const HELP_REPLY = [
  "👋 Soy tu bot de gastos. Escríbeme como hablas:",
  "",
  "• _gasté 15.50 en almuerzo con yape_",
  "• _ayer pagué 8 soles de taxi en efectivo_",
  "• _me pagaron 3500 de sueldo en el BCP_",
  "• _pasé 200 del BCP a Yape_",
  "",
  "Comandos:",
  "• *saldo*: cuánto tienes en cada cuenta",
  "• *últimos*: tus últimos movimientos",
  "• *borrar*: deshace lo último que registraste",
  "",
  "Si una cuenta o categoría no existe, la creo por ti.",
].join("\n");

export const UNKNOWN_REPLY = "🤔 No entendí. Prueba con _gasté 10 en comida_ o escribe *ayuda*.";

export const AI_UNAVAILABLE_HINT =
  "⚠️ La IA no está disponible ahora. Usa el formato simple:\n_gasto 15.50 comida yape almuerzo_\n_ingreso 3500 sueldo bcp_\n_transferencia 200 bcp efectivo_";

export const NOT_REGISTERED_REPLY = (phone: string) =>
  `Tu número *${phone}* no está registrado. Crea tu cuenta en la web con este mismo número para usar el bot.`;

export const formatCreated = (transaction: Transaction, notes: string[]) => {
  const lines = [
    TITLES[transaction.type],
    `💸 *${formatMoney(transaction.amount)}*${transaction.category ? ` · ${transaction.category.name}` : ""}`,
    `🏦 ${accountRoute(transaction)}`,
    `📅 ${formatLongDate(transaction.occurredAt)}`,
  ];
  if (transaction.description) lines.push(`📝 ${transaction.description}`);
  if (notes.length > 0) lines.push("", ...notes);
  lines.push("", "_Escribe *borrar* si te equivocaste._");
  return lines.join("\n");
};

export const formatBalance = (accounts: Account[]) => {
  const active = accounts.filter((account) => account.isActive);
  if (active.length === 0) return "Aún no tienes cuentas. Registra un gasto y creo una por ti.";
  const total = active.reduce((sum, account) => sum + account.balance, 0);
  return [
    "💰 *Tus saldos*",
    ...active.map((account) => `• ${account.name}: ${formatMoney(account.balance)}`),
    "",
    `*Total:* ${formatMoney(total)}`,
  ].join("\n");
};

export const formatRecent = (transactions: Transaction[]) => {
  if (transactions.length === 0) return "Aún no tienes movimientos registrados.";
  return [
    "🧾 *Últimos movimientos*",
    ...transactions.map((transaction) => {
      const label = transaction.category?.name ?? "Transferencia";
      const detail = transaction.description ? ` (${transaction.description})` : "";
      return `• ${formatShortDate(transaction.occurredAt)} ${SIGNS[transaction.type]}${formatMoney(transaction.amount)} ${label} · ${accountRoute(transaction)}${detail}`;
    }),
  ].join("\n");
};

export const formatDeleted = (transaction: Transaction) =>
  `🗑️ Borré el ${transaction.type === "transfer" ? "movimiento" : transaction.type === "income" ? "ingreso" : "gasto"} de *${formatMoney(transaction.amount)}* (${transaction.category?.name ?? accountRoute(transaction)}).`;
