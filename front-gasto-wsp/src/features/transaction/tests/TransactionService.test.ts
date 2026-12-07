import { toTransactionParams, toTransactionPayload } from "../services/TransactionService";
import { amountTone, formatSignedAmount } from "../utils/TransactionAmount";

const base = {
  amount: "15.5",
  accountId: "1",
  destinationAccountId: "2",
  categoryId: "10",
  description: "  ",
  occurredAt: "2026-11-20T12:30",
};

describe("toTransactionPayload", () => {
  it("drops the destination account for an expense and sends cents", () => {
    const payload = toTransactionPayload({ ...base, type: "expense" });
    expect(payload).toMatchObject({
      type: "expense",
      amount: 1550,
      accountId: 1,
      destinationAccountId: null,
      categoryId: 10,
      description: null,
    });
    expect(new Date(payload.occurredAt).getMinutes()).toBe(30);
  });

  it("drops the category for a transfer", () => {
    const payload = toTransactionPayload({ ...base, type: "transfer", description: "Retiro" });
    expect(payload).toMatchObject({ accountId: 1, destinationAccountId: 2, categoryId: null, description: "Retiro" });
  });
});

describe("toTransactionParams", () => {
  it("leaves out empty filters and converts days to a range", () => {
    const params = toTransactionParams({ type: "", accountId: "a", from: "2026-11-01", to: "2026-11-30" });
    expect(params.type).toBeUndefined();
    expect(params.accountId).toBe("a");
    expect(new Date(params.from!).getHours()).toBe(0);
    expect(new Date(params.to!).getHours()).toBe(23);
  });
});

describe("TransactionAmount", () => {
  it("adds the sign by type", () => {
    expect(formatSignedAmount("income", 1000)).toMatch(/^\+S\/\s?10\.00$/);
    expect(formatSignedAmount("expense", 1000)).toMatch(/^-S\/\s?10\.00$/);
    expect(formatSignedAmount("transfer", 1000)).toMatch(/^S\/\s?10\.00$/);
    expect(amountTone("expense")).toBe("text-destructive");
  });
});
