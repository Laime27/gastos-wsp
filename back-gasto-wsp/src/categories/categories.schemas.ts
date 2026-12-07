import { z } from 'zod';
import { paginationSchema } from '../common/pagination.js';
import { CATEGORY_TYPES } from './category.entity.js';

const categoryFields = {
  name: z.string().trim().min(1).max(100),
  type: z.enum(CATEGORY_TYPES),
};

export const createCategorySchema = z.object(categoryFields);
export type CreateCategory = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = z
  .object(categoryFields)
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'No hay datos para actualizar',
  );
export type UpdateCategory = z.infer<typeof updateCategorySchema>;

export const listCategoriesSchema = paginationSchema.extend({
  type: z.enum(CATEGORY_TYPES).optional(),
  search: z.string().trim().min(1).max(100).optional(),
});
export type ListCategories = z.infer<typeof listCategoriesSchema>;
