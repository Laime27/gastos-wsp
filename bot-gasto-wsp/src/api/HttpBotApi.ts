import axios, { type AxiosInstance } from "axios";
import type {
  Account,
  BotApi,
  Category,
  NewAccount,
  NewCategory,
  NewTransaction,
  Paginated,
  Transaction,
  User,
  UserApi,
} from "./types.js";

const MAX_PER_PAGE = 100;

class HttpUserApi implements UserApi {
  constructor(private readonly http: AxiosInstance) {}

  async me() {
    const { data } = await this.http.get<User>("/users/me");
    return data;
  }

  async listAccounts() {
    const { data } = await this.http.get<Paginated<Account>>("/accounts", { params: { perPage: MAX_PER_PAGE } });
    return data.data;
  }

  async createAccount(account: NewAccount) {
    const { data } = await this.http.post<Account>("/accounts", { ...account, initialBalance: 0, isActive: true });
    return data;
  }

  async listCategories() {
    const { data } = await this.http.get<Paginated<Category>>("/categories", { params: { perPage: MAX_PER_PAGE } });
    return data.data;
  }

  async createCategory(category: NewCategory) {
    const { data } = await this.http.post<Category>("/categories", category);
    return data;
  }

  async listTransactions(perPage: number) {
    const { data } = await this.http.get<Paginated<Transaction>>("/transactions", { params: { perPage } });
    return data.data;
  }

  async createTransaction(transaction: NewTransaction) {
    const { data } = await this.http.post<Transaction>("/transactions", transaction);
    return data;
  }

  async deleteTransaction(id: number) {
    await this.http.delete(`/transactions/${id}`);
  }
}

export const createHttpBotApi = (baseURL: string, botKey: string): BotApi => ({
  forPhone: (phone) =>
    new HttpUserApi(
      axios.create({
        baseURL,
        timeout: 10_000,
        headers: { Accept: "application/json", "X-Bot-Key": botKey, "X-User-Phone": phone },
      }),
    ),
});
