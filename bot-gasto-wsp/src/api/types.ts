export const ACCOUNT_KINDS = ["wallet", "bank", "cash"] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

export const CATEGORY_KINDS = ["expense", "income"] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const TRANSACTION_KINDS = ["expense", "income", "transfer"] as const;
export type TransactionKind = (typeof TRANSACTION_KINDS)[number];

export interface User {
  id: number;
  name: string;
  phone: string;
  isActive: boolean;
}

export interface Account {
  id: number;
  name: string;
  type: AccountKind;
  balance: number;
  isActive: boolean;
}

export interface Category {
  id: number;
  name: string;
  type: CategoryKind;
}

export interface Transaction {
  id: number;
  type: TransactionKind;
  amount: number;
  accountId: number;
  account: { id: number; name: string } | null;
  destinationAccountId: number | null;
  destinationAccount: { id: number; name: string } | null;
  categoryId: number | null;
  category: { id: number; name: string; type: CategoryKind } | null;
  description: string | null;
  occurredAt: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; perPage: number; total: number; lastPage: number };
}

export interface NewAccount {
  name: string;
  type: AccountKind;
}

export interface NewCategory {
  name: string;
  type: CategoryKind;
}

export interface NewTransaction {
  type: TransactionKind;
  amount: number;
  accountId: number;
  destinationAccountId: number | null;
  categoryId: number | null;
  description: string | null;
  occurredAt: string;
}

export interface UserApi {
  me(): Promise<User>;
  listAccounts(): Promise<Account[]>;
  createAccount(account: NewAccount): Promise<Account>;
  listCategories(): Promise<Category[]>;
  createCategory(category: NewCategory): Promise<Category>;
  listTransactions(perPage: number): Promise<Transaction[]>;
  createTransaction(transaction: NewTransaction): Promise<Transaction>;
  deleteTransaction(id: number): Promise<void>;
}

export interface BotApi {
  forPhone(phone: string): UserApi;
}
