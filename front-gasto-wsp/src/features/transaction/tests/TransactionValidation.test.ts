import { TransactionSchema, type TransactionFormData } from "../validations/TransactionValidation";

const ACCOUNT = "11111111-1111-4111-8111-111111111111";
const OTHER_ACCOUNT = "44444444-4444-4444-8444-444444444444";
const CATEGORY = "22222222-2222-4222-8222-222222222222";

const expense: TransactionFormData = {
  type: "expense",
  amount: "15.50",
  accountId: ACCOUNT,
  destinationAccountId: "",
  categoryId: CATEGORY,
  description: "Almuerzo",
  occurredAt: "2026-11-20T12:30",
};

const messages = (form: TransactionFormData) =>
  TransactionSchema.safeParse(form).error?.issues.map((issue) => issue.message) ?? [];

describe("TransactionValidation", () => {
  it("accepts a valid expense and a valid transfer", () => {
    expect(TransactionSchema.safeParse(expense).success).toBe(true);
    expect(
      TransactionSchema.safeParse({
        ...expense,
        type: "transfer",
        categoryId: "",
        destinationAccountId: OTHER_ACCOUNT,
      }).success,
    ).toBe(true);
  });

  it("rejects a zero or invalid amount", () => {
    expect(messages({ ...expense, amount: "0" })).toContain("El monto debe ser mayor a cero");
    expect(messages({ ...expense, amount: "-5" })).toContain("Ingresa un monto válido, ej. 15.50");
  });

  it("requires the account", () => {
    expect(messages({ ...expense, accountId: "" })).toContain("Selecciona la cuenta");
  });

  it("requires a category for incomes and expenses", () => {
    expect(messages({ ...expense, categoryId: "" })).toEqual(["Selecciona una categoría"]);
  });

  it("requires a different destination account for transfers", () => {
    const transfer = { ...expense, type: "transfer" as const, categoryId: "" };
    expect(messages(transfer)).toEqual(["Selecciona la cuenta destino"]);
    expect(messages({ ...transfer, destinationAccountId: ACCOUNT })).toEqual([
      "La cuenta destino debe ser distinta a la de origen",
    ]);
  });

  it("requires the date", () => {
    expect(messages({ ...expense, occurredAt: "" })).toContain("Indica la fecha del movimiento");
  });
});
