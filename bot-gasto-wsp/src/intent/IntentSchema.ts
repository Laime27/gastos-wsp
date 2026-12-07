import { z } from "zod";
import { ACCOUNT_KINDS, TRANSACTION_KINDS } from "../api/types.js";

export const INTENT_ACTIONS = ["create_transaction", "balance", "recent", "delete_last", "help", "unknown"] as const;
export type IntentAction = (typeof INTENT_ACTIONS)[number];

export const TransactionIntentSchema = z.object({
  type: z.enum(TRANSACTION_KINDS).describe("expense = gasto, income = ingreso, transfer = movimiento entre cuentas propias"),
  amount: z.number().positive().describe("Monto en soles, por ejemplo 15.5"),
  account: z.string().optional().describe("Cuenta de donde sale el dinero o donde entra el ingreso"),
  accountType: z.enum(ACCOUNT_KINDS).optional().describe("wallet = Yape/Plin, bank = banco, cash = efectivo"),
  destinationAccount: z.string().optional().describe("Solo transferencias: cuenta que recibe el dinero"),
  destinationAccountType: z.enum(ACCOUNT_KINDS).optional(),
  category: z.string().optional().describe("Solo gastos e ingresos: categoría corta, por ejemplo Comida"),
  description: z.string().optional().describe("Detalle breve del movimiento, por ejemplo almuerzo"),
  date: z.string().optional().describe("Fecha en formato YYYY-MM-DD"),
});

export const IntentSchema = z.object({
  action: z.enum(INTENT_ACTIONS),
  transaction: TransactionIntentSchema.optional(),
  reply: z.string().optional().describe("Solo para unknown: respuesta corta y amable en español"),
});

export type TransactionIntent = z.infer<typeof TransactionIntentSchema>;
export type Intent = z.infer<typeof IntentSchema>;

const UNSUPPORTED_KEYS = new Set(["$schema", "additionalProperties", "exclusiveMinimum"]);

const toGeminiSchema = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(toGeminiSchema);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !UNSUPPORTED_KEYS.has(key))
      .map(([key, child]) => [key, toGeminiSchema(child)]),
  );
};

export const INTENT_JSON_SCHEMA = toGeminiSchema(z.toJSONSchema(IntentSchema, { io: "input" }));
