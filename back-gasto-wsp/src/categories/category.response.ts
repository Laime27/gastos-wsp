import type { Category, CategoryType } from './category.entity.js';

export interface CategoryResponse {
  id: number;
  name: string;
  type: CategoryType;
  createdAt: Date;
  updatedAt: Date;
}

export function toCategoryResponse(category: Category): CategoryResponse {
  return {
    id: category.id,
    name: category.name,
    type: category.type,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}
