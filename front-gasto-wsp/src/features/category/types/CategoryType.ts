export const CATEGORY_KINDS = ["expense", "income"] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const CATEGORY_KIND_LABELS: Record<CategoryKind, string> = {
  expense: "Gasto",
  income: "Ingreso",
};

export interface CategoryType {
  id: number;
  name: string;
  type: CategoryKind;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryFiltersType {
  search: string;
  type: string;
}
