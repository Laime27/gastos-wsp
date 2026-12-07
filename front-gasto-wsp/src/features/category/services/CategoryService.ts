import axios from "@/lib/axiosConfig";
import type { PaginatedResponse } from "@/types/PaginationType";
import type { CategoryFiltersType, CategoryType } from "../types/CategoryType";
import type { CategoryFormData } from "../validations/CategoryValidation";

const BASE = "/categories";
const OPTIONS_PER_PAGE = 100;

export const listCategories = async (
  page = 1,
  filters?: Partial<CategoryFiltersType>,
): Promise<PaginatedResponse<CategoryType>> => {
  const { data } = await axios.get(BASE, {
    params: {
      page,
      search: filters?.search || undefined,
      type: filters?.type || undefined,
    },
  });
  return data;
};

export const listAllCategories = async (): Promise<CategoryType[]> => {
  const { data } = await axios.get<PaginatedResponse<CategoryType>>(BASE, {
    params: { perPage: OPTIONS_PER_PAGE },
  });
  return data.data;
};

export const createCategory = async (form: CategoryFormData): Promise<CategoryType> => {
  const { data } = await axios.post(BASE, form);
  return data;
};

export const updateCategory = async (id: number, form: CategoryFormData): Promise<CategoryType> => {
  const { data } = await axios.patch(`${BASE}/${id}`, form);
  return data;
};

export const deleteCategory = async (id: number) => {
  await axios.delete(`${BASE}/${id}`);
};
