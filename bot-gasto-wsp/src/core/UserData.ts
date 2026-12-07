import type { Account, AccountKind, Category, CategoryKind, UserApi } from "../api/types.js";
import { guessAccountKind } from "./accountKind.js";
import { capitalize, findByName } from "./text.js";
import { UserFacingError } from "./UserFacingError.js";

const DEFAULT_ACCOUNT = { name: "Efectivo", type: "cash" } as const;

export const DEFAULT_CATEGORY_NAMES: Record<CategoryKind, string> = {
  expense: "Otros gastos",
  income: "Otros ingresos",
};

export class UserData {
  readonly created: string[] = [];

  constructor(
    private readonly api: UserApi,
    readonly accounts: Account[],
    readonly categories: Category[],
  ) {}

  static async load(api: UserApi) {
    const [accounts, categories] = await Promise.all([api.listAccounts(), api.listCategories()]);
    return new UserData(api, accounts, categories);
  }

  get activeAccounts() {
    return this.accounts.filter((account) => account.isActive);
  }

  async accountNamed(name: string, kind?: AccountKind) {
    const active = findByName(this.activeAccounts, name);
    if (active) return active;

    const inactive = findByName(this.accounts, name);
    if (inactive) {
      throw new UserFacingError(`La cuenta *${inactive.name}* está desactivada. Actívala en la web o usa otra cuenta.`);
    }

    const account = await this.api.createAccount({ name: capitalize(name), type: kind ?? guessAccountKind(name) });
    this.accounts.push(account);
    this.created.push(`🆕 Creé la cuenta *${account.name}*`);
    return account;
  }

  async defaultAccount() {
    const active = this.activeAccounts;
    if (active.length === 1) return active[0]!;

    if (active.length > 1) {
      const [latest] = await this.api.listTransactions(1);
      const recent = latest && active.find((account) => account.id === latest.accountId);
      return recent ?? active[0]!;
    }

    return this.accountNamed(DEFAULT_ACCOUNT.name, DEFAULT_ACCOUNT.type);
  }

  async categoryNamed(name: string | undefined, type: CategoryKind) {
    const sameType = this.categories.filter((category) => category.type === type);
    const wanted = name?.trim() || DEFAULT_CATEGORY_NAMES[type];
    const existing = findByName(sameType, wanted);
    if (existing) return existing;

    const category = await this.api.createCategory({ name: capitalize(wanted), type });
    this.categories.push(category);
    this.created.push(`🆕 Creé la categoría *${category.name}*`);
    return category;
  }
}
