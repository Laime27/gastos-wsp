import type { AccountType } from "@/features/account/types/AccountType";

export const totalBalance = (accounts: AccountType[]) =>
  accounts.filter((account) => account.isActive).reduce((sum, account) => sum + account.balance, 0);
