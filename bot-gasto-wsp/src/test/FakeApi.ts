import { AxiosError, AxiosHeaders } from "axios";
import type {
  Account,
  BotApi,
  Category,
  NewAccount,
  NewCategory,
  NewTransaction,
  Transaction,
  User,
  UserApi,
} from "../api/types.js";

export const apiError = (status: number, data: Record<string, unknown>) =>
  new AxiosError("error", "ERR", undefined, undefined, {
    status,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data,
  });

let sequence = 0;
const nextId = () => ++sequence;

export const makeAccount = (overrides: Partial<Account> = {}): Account => ({
  id: nextId(),
  name: "Yape",
  type: "wallet",
  balance: 10000,
  isActive: true,
  ...overrides,
});

export const makeCategory = (overrides: Partial<Category> = {}): Category => ({
  id: nextId(),
  name: "Comida",
  type: "expense",
  ...overrides,
});

export class FakeUserApi implements UserApi {
  registered = true;
  registeredPhones: string[] | null = null;
  currentPhone = "";
  user: User = { id: 1, name: "Ana", phone: "51987654321", isActive: true };
  accounts: Account[] = [];
  categories: Category[] = [];
  transactions: Transaction[] = [];
  deleted: number[] = [];
  createTransactionError: unknown;

  async me() {
    const unknownPhone = this.registeredPhones !== null && !this.registeredPhones.includes(this.currentPhone);
    if (!this.registered || unknownPhone) {
      throw apiError(401, { message: "El número no está registrado", errorCode: "phone_not_registered" });
    }
    return this.user;
  }

  async listAccounts() {
    return [...this.accounts];
  }

  async createAccount(account: NewAccount) {
    const created = makeAccount({ ...account, balance: 0 });
    this.accounts.push(created);
    return created;
  }

  async listCategories() {
    return [...this.categories];
  }

  async createCategory(category: NewCategory) {
    const created = makeCategory(category);
    this.categories.push(created);
    return created;
  }

  async listTransactions(perPage: number) {
    return this.transactions.slice(0, perPage);
  }

  async createTransaction(input: NewTransaction) {
    if (this.createTransactionError) throw this.createTransactionError;
    const find = (id: number | null) => this.accounts.find((account) => account.id === id);
    const account = find(input.accountId);
    const destination = find(input.destinationAccountId);
    const category = this.categories.find((item) => item.id === input.categoryId);
    const transaction: Transaction = {
      id: nextId(),
      ...input,
      account: account ? { id: account.id, name: account.name } : null,
      destinationAccount: destination ? { id: destination.id, name: destination.name } : null,
      category: category ?? null,
    };
    this.transactions.unshift(transaction);
    return transaction;
  }

  async deleteTransaction(id: number) {
    this.deleted.push(id);
    this.transactions = this.transactions.filter((transaction) => transaction.id !== id);
  }
}

export const fakeBotApi = (userApi: FakeUserApi): BotApi & { phones: string[] } => {
  const phones: string[] = [];
  return {
    phones,
    forPhone: (phone) => {
      phones.push(phone);
      userApi.currentPhone = phone;
      return userApi;
    },
  };
};
