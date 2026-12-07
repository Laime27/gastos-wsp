import axios from "@/lib/axiosConfig";
import { endOfDayIso, fromDateTimeLocal, startOfDayIso } from "@/lib/date";
import { inputToCents } from "@/lib/money";
import type { PaginatedResponse } from "@/types/PaginationType";
import type {
  TransactionFiltersType,
  TransactionPayload,
  TransactionType,
} from "../types/TransactionType";
import type { TransactionFormData } from "../validations/TransactionValidation";

const BASE = "/transactions";

export const toTransactionPayload = (form: TransactionFormData): TransactionPayload => {
  const isTransfer = form.type === "transfer";
  return {
    type: form.type,
    amount: inputToCents(form.amount),
    accountId: Number(form.accountId),
    destinationAccountId: isTransfer ? Number(form.destinationAccountId) : null,
    categoryId: isTransfer ? null : Number(form.categoryId),
    description: form.description.trim() || null,
    occurredAt: fromDateTimeLocal(form.occurredAt),
  };
};

export const toTransactionParams = (filters?: Partial<TransactionFiltersType>) => ({
  type: filters?.type || undefined,
  accountId: filters?.accountId || undefined,
  categoryId: filters?.categoryId || undefined,
  from: filters?.from ? startOfDayIso(filters.from) : undefined,
  to: filters?.to ? endOfDayIso(filters.to) : undefined,
});

export const listTransactions = async (
  page = 1,
  filters?: Partial<TransactionFiltersType>,
  perPage?: number,
): Promise<PaginatedResponse<TransactionType>> => {
  const { data } = await axios.get(BASE, {
    params: { page, perPage, ...toTransactionParams(filters) },
  });
  return data;
};

export const createTransaction = async (form: TransactionFormData): Promise<TransactionType> => {
  const { data } = await axios.post(BASE, toTransactionPayload(form));
  return data;
};

export const updateTransaction = async (
  id: number,
  form: TransactionFormData,
): Promise<TransactionType> => {
  const { data } = await axios.patch(`${BASE}/${id}`, toTransactionPayload(form));
  return data;
};

export const deleteTransaction = async (id: number) => {
  await axios.delete(`${BASE}/${id}`);
};
