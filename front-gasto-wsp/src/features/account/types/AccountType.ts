export const ACCOUNT_KINDS = ["wallet", "bank", "cash"] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

export const ACCOUNT_KIND_LABELS: Record<AccountKind, string> = {
  wallet: "Billetera digital",
  bank: "Banco",
  cash: "Efectivo",
};

export interface AccountType {
  id: number;
  name: string;
  type: AccountKind;
  initialBalance: number;
  balance: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccountFiltersType {
  search: string;
  type: string;
  isActive: string;
}

export interface AccountPayload {
  name: string;
  type: AccountKind;
  initialBalance: number;
  isActive: boolean;
}
