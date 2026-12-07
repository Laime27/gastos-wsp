import { useConfirmTarget } from "@/hooks/useConfirmTarget";
import { useModalState } from "@/hooks/useModalState";
import { usePaginatedQuery } from "@/hooks/usePaginatedQuery";
import { useSearchFilter } from "@/hooks/useSearchFilter";
import { useUrlFilters } from "@/hooks/useUrlFilters";
import { listCategories } from "../services/CategoryService";
import type { CategoryType } from "../types/CategoryType";
import type { CategoryFormData } from "../validations/CategoryValidation";
import { useCreateCategory, useDeleteCategory, useUpdateCategory } from "./useCategoryMutations";

const FILTER_KEYS = ["search", "type"] as const;

export const useCategory = () => {
  const url = useUrlFilters(FILTER_KEYS);
  const searchFilter = useSearchFilter(url.values.search, (value) => url.setValue("search", value));

  const query = usePaginatedQuery<CategoryType>({
    queryKey: ["categories", url.values],
    queryFn: (page) => listCategories(page, url.values),
  });

  const modalState = useModalState<CategoryType>();
  const create = useCreateCategory(modalState.close);
  const update = useUpdateCategory(modalState.close);
  const remove = useDeleteCategory();

  const filters = {
    search: searchFilter.search,
    setSearch: searchFilter.setSearch,
    type: url.values.type,
    setType: (value: string) => url.setValue("type", value),
    hasActive: url.hasActive,
    clear: () => {
      searchFilter.reset();
      url.clear();
    },
  };

  const modal = {
    ...modalState,
    submit: async (form: CategoryFormData) => {
      const selected = modalState.selected;
      if (selected) await update.mutateAsync({ id: selected.id, form });
      else await create.mutateAsync(form);
    },
  };

  const removal = useConfirmTarget<CategoryType>((category) => remove.mutateAsync(category.id));

  return { data: query.data, pagination: query.pagination, filters, modal, removal };
};
