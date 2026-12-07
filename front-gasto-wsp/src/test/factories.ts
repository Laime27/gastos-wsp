import type { AccountType } from "@/features/account/types/AccountType";
import type { CategoryType } from "@/features/category/types/CategoryType";
import type { TransactionType } from "@/features/transaction/types/TransactionType";
import type { PaginatedResponse } from "@/types/PaginationType";

const TIMESTAMP = "2026-11-01T10:00:00.000Z";

export const paginated = <T,>(
  data: T[],
  meta: Partial<PaginatedResponse<T>["meta"]> = {},
): PaginatedResponse<T> => ({
  data,
  meta: { page: 1, perPage: 10, total: data.length, lastPage: 1, ...meta },
});

export const makeAccount = (overrides: Partial<AccountType> = {}): AccountType => ({
  id: 1,
  name: "Yape",
  type: "wallet",
  initialBalance: 15000,
  balance: 13450,
  isActive: true,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...overrides,
});

export const makeCategory = (overrides: Partial<CategoryType> = {}): CategoryType => ({
  id: 10,
  name: "Comida",
  type: "expense",
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...overrides,
});

export const makeTransaction = (overrides: Partial<TransactionType> = {}): TransactionType => ({
  id: 100,
  type: "expense",
  amount: 1550,
  accountId: 1,
  account: { id: 1, name: "Yape" },
  destinationAccountId: null,
  destinationAccount: null,
  categoryId: 10,
  category: { id: 10, name: "Comida", type: "expense" },
  description: "Almuerzo",
  occurredAt: "2026-11-20T17:30:00.000Z",
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...overrides,
});
