import { z } from "zod";
import { inputToCents, SIGNED_MONEY_PATTERN } from "@/lib/money";
import { ACCOUNT_KINDS } from "../types/AccountType";

const MAX_CENTS = 2_000_000_000;

export const AccountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(100, "El nombre no puede tener más de 100 caracteres"),
  type: z.enum(ACCOUNT_KINDS, "Selecciona el tipo de cuenta"),
  initialBalance: z
    .string()
    .trim()
    .regex(SIGNED_MONEY_PATTERN, "Ingresa un monto válido, ej. 150.00")
    .refine((value) => Math.abs(inputToCents(value)) <= MAX_CENTS, "El monto es demasiado grande"),
  isActive: z.boolean(),
});

export type AccountFormData = z.infer<typeof AccountSchema>;
