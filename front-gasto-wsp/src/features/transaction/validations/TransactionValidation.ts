import { z } from "zod";
import { inputToCents, MONEY_PATTERN } from "@/lib/money";
import { TRANSACTION_KINDS } from "../types/TransactionType";

const MAX_CENTS = 2_000_000_000;

export const TransactionSchema = z
  .object({
    type: z.enum(TRANSACTION_KINDS, "Selecciona el tipo de movimiento"),
    amount: z
      .string()
      .trim()
      .regex(MONEY_PATTERN, "Ingresa un monto válido, ej. 15.50")
      .refine((value) => inputToCents(value) > 0, "El monto debe ser mayor a cero")
      .refine((value) => inputToCents(value) <= MAX_CENTS, "El monto es demasiado grande"),
    accountId: z.string().min(1, "Selecciona la cuenta"),
    destinationAccountId: z.string(),
    categoryId: z.string(),
    description: z.string().trim().max(255, "La descripción no puede tener más de 255 caracteres"),
    occurredAt: z
      .string()
      .min(1, "Indica la fecha del movimiento")
      .refine((value) => !Number.isNaN(new Date(value).getTime()), "La fecha no es válida"),
  })
  .superRefine((value, ctx) => {
    if (value.type !== "transfer") {
      if (!value.categoryId) {
        ctx.addIssue({ code: "custom", path: ["categoryId"], message: "Selecciona una categoría" });
      }
      return;
    }
    if (!value.destinationAccountId) {
      ctx.addIssue({
        code: "custom",
        path: ["destinationAccountId"],
        message: "Selecciona la cuenta destino",
      });
    } else if (value.destinationAccountId === value.accountId) {
      ctx.addIssue({
        code: "custom",
        path: ["destinationAccountId"],
        message: "La cuenta destino debe ser distinta a la de origen",
      });
    }
  });

export type TransactionFormData = z.infer<typeof TransactionSchema>;
