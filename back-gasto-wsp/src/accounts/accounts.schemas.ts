import { z } from 'zod';
import { paginationSchema } from '../common/pagination.js';
import { ACCOUNT_TYPES } from './account.entity.js';

const accountFields = {
  name: z.string().trim().min(1).max(100),
  type: z.enum(ACCOUNT_TYPES),
  initialBalance: z.number().int().min(-2_000_000_000).max(2_000_000_000),
  isActive: z.boolean(),
};

export const createAccountSchema = z.object({
  ...accountFields,
  initialBalance: accountFields.initialBalance.default(0),
  isActive: accountFields.isActive.default(true),
});
export type CreateAccount = z.infer<typeof createAccountSchema>;

export const updateAccountSchema = z
  .object(accountFields)
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'No hay datos para actualizar',
  );
export type UpdateAccount = z.infer<typeof updateAccountSchema>;

export const listAccountsSchema = paginationSchema.extend({
  type: z.enum(ACCOUNT_TYPES).optional(),
  isActive: z.stringbool().optional(),
  search: z.string().trim().min(1).max(100).optional(),
});
export type ListAccounts = z.infer<typeof listAccountsSchema>;
