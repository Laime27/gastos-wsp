import axios from "@/lib/axiosConfig";
import { inputToCents } from "@/lib/money";
import type { PaginatedResponse } from "@/types/PaginationType";
import type { AccountFiltersType, AccountPayload, AccountType } from "../types/AccountType";
import type { AccountFormData } from "../validations/AccountValidation";

const BASE = "/accounts";
const OPTIONS_PER_PAGE = 100;

export const toAccountPayload = (form: AccountFormData): AccountPayload => ({
  name: form.name,
  type: form.type,
  initialBalance: inputToCents(form.initialBalance),
  isActive: form.isActive,
});

export const listAccounts = async (
  page = 1,
  filters?: Partial<AccountFiltersType>,
): Promise<PaginatedResponse<AccountType>> => {
  const { data } = await axios.get(BASE, {
    params: {
      page,
      search: filters?.search || undefined,
      type: filters?.type || undefined,
      isActive: filters?.isActive || undefined,
    },
  });
  return data;
};

export const listAllAccounts = async (): Promise<AccountType[]> => {
  const { data } = await axios.get<PaginatedResponse<AccountType>>(BASE, {
    params: { perPage: OPTIONS_PER_PAGE },
  });
  return data.data;
};

export const createAccount = async (form: AccountFormData): Promise<AccountType> => {
  const { data } = await axios.post(BASE, toAccountPayload(form));
  return data;
};

export const updateAccount = async (id: number, form: AccountFormData): Promise<AccountType> => {
  const { data } = await axios.patch(`${BASE}/${id}`, toAccountPayload(form));
  return data;
};

export const deleteAccount = async (id: number) => {
  await axios.delete(`${BASE}/${id}`);
};
