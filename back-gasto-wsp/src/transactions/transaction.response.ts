import type { Account } from '../accounts/account.entity.js';
import type { Category, CategoryType } from '../categories/category.entity.js';
import type { Transaction, TransactionType } from './transaction.entity.js';

interface AccountSummary {
  id: number;
  name: string;
}

interface CategorySummary {
  id: number;
  name: string;
  type: CategoryType;
}

export interface TransactionResponse {
  id: number;
  type: TransactionType;
  amount: number;
  accountId: number;
  account: AccountSummary | null;
  destinationAccountId: number | null;
  destinationAccount: AccountSummary | null;
  categoryId: number | null;
  category: CategorySummary | null;
  description: string | null;
  occurredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

function accountSummary(
  account: Account | null | undefined,
): AccountSummary | null {
  return account ? { id: account.id, name: account.name } : null;
}

function categorySummary(
  category: Category | null | undefined,
): CategorySummary | null {
  return category
    ? { id: category.id, name: category.name, type: category.type }
    : null;
}

export function toTransactionResponse(
  transaction: Transaction,
): TransactionResponse {
  return {
    id: transaction.id,
    type: transaction.type,
    amount: transaction.amount,
    accountId: transaction.accountId,
    account: accountSummary(transaction.account),
    destinationAccountId: transaction.destinationAccountId,
    destinationAccount: accountSummary(transaction.destinationAccount),
    categoryId: transaction.categoryId,
    category: categorySummary(transaction.category),
    description: transaction.description,
    occurredAt: transaction.occurredAt,
    createdAt: transaction.createdAt,
    updatedAt: transaction.updatedAt,
  };
}
