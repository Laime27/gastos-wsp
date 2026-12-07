import { useConfirmTarget } from "@/hooks/useConfirmTarget";
import { useModalState } from "@/hooks/useModalState";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
import { useSearchFilter } from "@/hooks/useSearchFilter";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { listAccounts } from "../services/AccountService";
import type { AccountType } from "../types/AccountType";
import type { AccountFormData } from "../validations/AccountValidation";
import { useCreateAccount, useDeleteAccount, useUpdateAccount } from "./useAccountMutations";

const FILTER_KEYS = ["search", "type", "isActive"] as const;

export const useAccount = () => {
  const url = useUrlFilters(FILTER_KEYS);
  const searchFilter = useSearchFilter(url.values.search, (value) => url.setValue("search", value));

  const query = usePaginatedQuery<AccountType>({
    queryKey: ["accounts", url.values],
    queryFn: (page) => listAccounts(page, url.values),
  });

  const modalState = useModalState<AccountType>();
  const create = useCreateAccount(modalState.close);
  const update = useUpdateAccount(modalState.close);
  const remove = useDeleteAccount();

  const filters = {
    search: searchFilter.search,
    setSearch: searchFilter.setSearch,
    type: url.values.type,
    setType: (value: string) => url.setValue("type", value),
    isActive: url.values.isActive,
    setIsActive: (value: string) => url.setValue("isActive", value),
    hasActive: url.hasActive,
    clear: () => {
      searchFilter.reset();
      url.clear();
    },
  };

  const modal = {
    ...modalState,
    isSaving: create.isPending || update.isPending,
    submit: async (form: AccountFormData) => {
      const selected = modalState.selected;
      if (selected) await update.mutateAsync({ id: selected.id, form });
      else await create.mutateAsync(form);
    },
  };

  const removal = useConfirmTarget<AccountType>((account) => remove.mutateAsync(account.id));

  return { data: query.data, pagination: query.pagination, filters, modal, removal };
};
