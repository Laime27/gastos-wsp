import { useQuery } from "@tanstack/react-query";
import { listAllCategories } from "../services/CategoryService";
import type { CategoryKind } from "../types/CategoryType";

export const useCategoryOptions = (kind?: CategoryKind | "") => {
  const query = useQuery({ queryKey: ["categories", "all"], queryFn: listAllCategories });
  const categories = query.data ?? [];

  return {
    categories,
    options: categories
      .filter((category) => !kind || category.type === kind)
      .map((category) => ({ value: String(category.id), label: category.name })),
    isLoading: query.isLoading,
  };
};
