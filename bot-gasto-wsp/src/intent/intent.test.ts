import { buildPrompt } from "./buildPrompt.js";
import { INTENT_JSON_SCHEMA, IntentSchema } from "./IntentSchema.js";
import { parseCommand, parseSimpleFormat } from "./ruleParser.js";

describe("parseCommand", () => {
  it("recognizes commands with accents and capitals", () => {
    expect(parseCommand("Saldo")).toEqual({ action: "balance" });
    expect(parseCommand("ÚLTIMOS")).toEqual({ action: "recent" });
    expect(parseCommand("borrar último")).toEqual({ action: "delete_last" });
    expect(parseCommand("gasté 5 en comida")).toBeNull();
  });
});

describe("parseSimpleFormat", () => {
  it("reads an expense", () => {
    expect(parseSimpleFormat("gasto 15,50 comida yape almuerzo con amigos")).toEqual({
      action: "create_transaction",
      transaction: {
        type: "expense",
        amount: 15.5,
        category: "comida",
        account: "yape",
        description: "almuerzo con amigos",
      },
    });
  });

  it("skips filler words and punctuation in a free sentence", () => {
    expect(parseSimpleFormat("gasté 15 en almuerzo.")?.transaction).toEqual({
      type: "expense",
      amount: 15,
      category: "almuerzo",
      account: undefined,
      description: undefined,
    });
    expect(parseSimpleFormat("gaste 8 soles de taxi con yape")?.transaction).toMatchObject({
      category: "taxi",
      account: "yape",
    });
  });

  it("reads a transfer", () => {
    expect(parseSimpleFormat("transferencia 200 del bcp a efectivo")?.transaction).toMatchObject({
      type: "transfer",
      account: "bcp",
      destinationAccount: "efectivo",
    });
  });

  it("ignores free text", () => {
    expect(parseSimpleFormat("ayer gasté cinco soles")).toBeNull();
    expect(parseSimpleFormat("gasto cero comida")).toBeNull();
  });
});

describe("IntentSchema", () => {
  it("sends Gemini a schema without unsupported keywords", () => {
    const json = JSON.stringify(INTENT_JSON_SCHEMA);
    expect(json).not.toContain("$schema");
    expect(json).not.toContain("additionalProperties");
    expect(json).not.toContain("exclusiveMinimum");
  });

  it("rejects a zero amount from the model", () => {
    const result = IntentSchema.safeParse({
      action: "create_transaction",
      transaction: { type: "expense", amount: 0 },
    });
    expect(result.success).toBe(false);
  });
});

describe("buildPrompt", () => {
  it("includes today and only active accounts", () => {
    const prompt = buildPrompt({
      now: new Date(2026, 10, 23, 10),
      accounts: [
        { id: 1, name: "Yape", type: "wallet", balance: 0, isActive: true },
        { id: 2, name: "Vieja", type: "bank", balance: 0, isActive: false },
      ],
      categories: [{ id: 3, name: "Comida", type: "expense" }],
    });
    expect(prompt).toContain("2026-11-23");
    expect(prompt).toContain("- Yape (billetera)");
    expect(prompt).not.toContain("Vieja");
    expect(prompt).toContain("- Comida (gasto)");
  });
});
