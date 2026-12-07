import { useAccountOptions } from "@/features/account/hooks/useAccountOptions";
import { useCategoryOptions } from "@/features/category/hooks/useCategoryOptions";
import type { CategoryKind } from "@/features/category/types/CategoryType";
import { useConfirmTarget } from "@/hooks/useConfirmTarget";
import { useModalState } from "@/hooks/useModalState";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { listTransactions } from "../services/TransactionService";
import type { TransactionType } from "../types/TransactionType";
import type { TransactionFormData } from "../validations/TransactionValidation";
import {
  useCreateTransaction,
  useDeleteTransaction,
  useUpdateTransaction,
} from "./useTransactionMutations";

const FILTER_KEYS = ["type", "accountId", "categoryId", "from", "to"] as const;

const toCategoryKind = (type: string): CategoryKind | "" =>
  type === "income" || type === "expense" ? type : "";

export const useTransaction = () => {
  const url = useUrlFilters(FILTER_KEYS);
  const accountOptions = useAccountOptions();
  const categoryOptions = useCategoryOptions(toCategoryKind(url.values.type));

  const query = usePaginatedQuery<TransactionType>({
    queryKey: ["transactions", url.values],
    queryFn: (page) => listTransactions(page, url.values),
  });

  const modalState = useModalState<TransactionType>();
  const create = useCreateTransaction(modalState.close);
  const update = useUpdateTransaction(modalState.close);
  const remove = useDeleteTransaction();

  const filters = {
    ...url.values,
    setType: (value: string) => url.setValues({ type: value, categoryId: "" }),
    setAccountId: (value: string) => url.setValue("accountId", value),
    setCategoryId: (value: string) => url.setValue("categoryId", value),
    setFrom: (value: string) => url.setValue("from", value),
    setTo: (value: string) => url.setValue("to", value),
    accountOptions: accountOptions.options,
    categoryOptions: categoryOptions.options,
    hasActive: url.hasActive,
    clear: url.clear,
  };

  const modal = {
    ...modalState,
    submit: async (form: TransactionFormData) => {
      const selected = modalState.selected;
      if (selected) await update.mutateAsync({ id: selected.id, form });
      else await create.mutateAsync(form);
    },
  };

  const removal = useConfirmTarget<TransactionType>((transaction) =>
    remove.mutateAsync(transaction.id),
  );

  return { data: query.data, pagination: query.pagination, filters, modal, removal };
};
