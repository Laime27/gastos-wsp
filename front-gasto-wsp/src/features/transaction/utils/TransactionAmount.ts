import { formatMoney } from "@/lib/money";
import type { TransactionKind } from "../types/TransactionType";

const SIGNS: Record<TransactionKind, string> = {
  income: "+",
  expense: "-",
  transfer: "",
};

export const formatSignedAmount = (type: TransactionKind, cents: number) =>
  `${SIGNS[type]}${formatMoney(cents)}`;

export const amountTone = (type: TransactionKind) => {
  if (type === "income") return "text-success";
  if (type === "expense") return "text-destructive";
  return "text-info";
};
