import type { AccountKind } from "../api/types.js";
import { normalize } from "./text.js";

const WALLETS = ["yape", "plin", "tunki", "lukita", "agora", "billetera", "wallet", "paypal", "mercado pago"];
const BANKS = ["bcp", "bbva", "interbank", "scotiabank", "banbif", "pichincha", "banco", "caja", "tarjeta", "cuenta"];
const CASH = ["efectivo", "cash", "billete", "bolsillo", "sencillo"];

const includesAny = (name: string, words: string[]) => words.some((word) => name.includes(word));

export const guessAccountKind = (name: string): AccountKind => {
  const clean = normalize(name);
  if (includesAny(clean, CASH)) return "cash";
  if (includesAny(clean, WALLETS)) return "wallet";
  if (includesAny(clean, BANKS)) return "bank";
  return "wallet";
};
