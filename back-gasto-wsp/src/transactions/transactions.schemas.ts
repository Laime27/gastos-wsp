import { z } from 'zod';
import { paginationSchema } from '../common/pagination.js';
import { idField, idParam, money } from '../common/schemas.js';
import { TRANSACTION_TYPES } from './transaction.entity.js';
import { transactionShapeViolations } from './transaction.rules.js';

const transactionFields = {
  type: z.enum(TRANSACTION_TYPES),
  amount: money,
  accountId: idField,
  destinationAccountId: idField.nullable(),
  categoryId: idField.nullable(),
  description: z.string().trim().max(255).nullable(),
  occurredAt: z.coerce.date(),
};

export const createTransactionSchema = z
  .object({
    ...transactionFields,
    destinationAccountId: transactionFields.destinationAccountId.default(null),
    categoryId: transactionFields.categoryId.default(null),
    description: transactionFields.description.default(null),
    occurredAt: transactionFields.occurredAt.default(() => new Date()),
  })
  .superRefine((value, ctx) => {
    for (const violation of transactionShapeViolations(value)) {
      ctx.addIssue({
        code: 'custom',
        path: [violation.path],
        message: violation.message,
      });
    }
  });
export type CreateTransaction = z.infer<typeof createTransactionSchema>;

export const updateTransactionSchema = z
  .object(transactionFields)
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'No hay datos para actualizar',
  );
export type UpdateTransaction = z.infer<typeof updateTransactionSchema>;

export const listTransactionsSchema = paginationSchema
  .extend({
    type: z.enum(TRANSACTION_TYPES).optional(),
    accountId: idParam.optional(),
    categoryId: idParam.optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
  })
  .refine((value) => !value.from || !value.to || value.from <= value.to, {
    path: ['to'],
    message: 'La fecha final debe ser mayor o igual a la inicial',
  });
export type ListTransactions = z.infer<typeof listTransactionsSchema>;
