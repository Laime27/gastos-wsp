import type { TransactionKind } from "../api/types.js";
import { parseAmount } from "../core/money.js";
import { normalize } from "../core/text.js";
import type { Intent } from "./IntentSchema.js";

const COMMANDS: Record<string, Intent["action"]> = {
  ayuda: "help",
  help: "help",
  menu: "help",
  hola: "help",
  inicio: "help",
  saldo: "balance",
  saldos: "balance",
  "cuanto tengo": "balance",
  "mis saldos": "balance",
  ultimos: "recent",
  movimientos: "recent",
  "ultimos movimientos": "recent",
  "mis gastos": "recent",
  borrar: "delete_last",
  deshacer: "delete_last",
  "borrar ultimo": "delete_last",
  "eliminar ultimo": "delete_last",
};

const TYPE_WORDS: Record<string, TransactionKind> = {
  gasto: "expense",
  gaste: "expense",
  ingreso: "income",
  ingrese: "income",
  transferencia: "transfer",
  transferi: "transfer",
};

export const parseCommand = (text: string): Intent | null => {
  const action = COMMANDS[normalize(text)];
  return action ? { action } : null;
};

const FILLER_WORDS = new Set([
  "en", "de", "del", "con", "por", "para", "a", "al", "el", "la", "los", "las", "mi", "mis",
  "un", "una", "desde", "hacia", "soles", "sol", "s",
]);

const cleanWord = (word: string) => word.replace(/^[¡¿"']+|[.,;:!?"']+$/g, "");

export const parseSimpleFormat = (text: string): Intent | null => {
  const [typeWord, amountWord, ...others] = text.trim().split(/\s+/);
  const type = typeWord ? TYPE_WORDS[normalize(typeWord)] : undefined;
  const amount = amountWord ? parseAmount(amountWord.replace(/[.;:!?]+$/, "")) : undefined;
  if (!type || amount === undefined || amount <= 0) return null;

  const words = others.map(cleanWord).filter(Boolean);
  const picked: string[] = [];
  let index = 0;
  while (index < words.length && picked.length < 2) {
    const word = words[index]!;
    if (!FILLER_WORDS.has(normalize(word))) picked.push(word);
    index += 1;
  }
  const [first, second] = picked;
  const description = words.slice(index).join(" ") || undefined;

  if (type === "transfer") {
    return {
      action: "create_transaction",
      transaction: { type, amount, account: first, destinationAccount: second, description },
    };
  }

  return {
    action: "create_transaction",
    transaction: { type, amount, category: first, account: second, description },
  };
};
