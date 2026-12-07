import type { Account, AccountType } from './account.entity.js';

export interface AccountResponse {
  id: number;
  name: string;
  type: AccountType;
  initialBalance: number;
  balance: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export function toAccountResponse(
  account: Account,
  movement = 0,
): AccountResponse {
  return {
    id: account.id,
    name: account.name,
    type: account.type,
    initialBalance: account.initialBalance,
    balance: account.initialBalance + movement,
    isActive: account.isActive,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
  };
}
