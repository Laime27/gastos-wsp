import type { CategoryKind } from "@/features/category/types/CategoryType";

export const TRANSACTION_KINDS = ["expense", "income", "transfer"] as const;
export type TransactionKind = (typeof TRANSACTION_KINDS)[number];

export const TRANSACTION_KIND_LABELS: Record<TransactionKind, string> = {
  expense: "Gasto",
  income: "Ingreso",
  transfer: "Transferencia",
};

interface AccountSummaryType {
  id: number;
  name: string;
}

interface CategorySummaryType {
  id: number;
  name: string;
  type: CategoryKind;
}

export interface TransactionType {
  id: number;
  type: TransactionKind;
  amount: number;
  accountId: number;
  account: AccountSummaryType | null;
  destinationAccountId: number | null;
  destinationAccount: AccountSummaryType | null;
  categoryId: number | null;
  category: CategorySummaryType | null;
  description: string | null;
  occurredAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionFiltersType {
  type: string;
  accountId: string;
  categoryId: string;
  from: string;
  to: string;
}

export interface TransactionPayload {
  type: TransactionKind;
  amount: number;
  accountId: number;
  destinationAccountId: number | null;
  categoryId: number | null;
  description: string | null;
  occurredAt: string;
}
