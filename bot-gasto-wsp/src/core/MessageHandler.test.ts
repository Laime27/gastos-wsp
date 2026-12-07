import type { IntentParser } from "../intent/IntentParser.js";
import type { Intent } from "../intent/IntentSchema.js";
import { fakeBotApi, FakeUserApi, makeAccount, makeCategory } from "../test/FakeApi.js";
import { createMessageHandler } from "./MessageHandler.js";
import { AI_UNAVAILABLE_HINT, HELP_REPLY } from "./replies.js";
import { SessionMemory } from "./SessionMemory.js";

const PHONE = "51987654321";
const NOW = new Date(2026, 10, 23, 15, 30);

const parserReturning = (intent: Intent | null): IntentParser & { calls: string[] } => {
  const calls: string[] = [];
  return {
    calls,
    parse: async (text) => {
      calls.push(text);
      return intent;
    },
  };
};

const failingParser: IntentParser = {
  parse: async () => {
    throw new Error("429 quota exceeded");
  },
};

const setup = (parser: IntentParser | null, replyUnregistered = false) => {
  const userApi = new FakeUserApi();
  const botApi = fakeBotApi(userApi);
  const handle = createMessageHandler({
    api: botApi,
    countryCode: "51",
    parser,
    memory: new SessionMemory(),
    replyUnregistered,
    now: () => NOW,
  });
  return { userApi, botApi, handle };
};

const expenseIntent = (transaction: Partial<NonNullable<Intent["transaction"]>> = {}): Intent => ({
  action: "create_transaction",
  transaction: { type: "expense", amount: 5, category: "Comida", ...transaction },
});

describe("MessageHandler", () => {
  it("stays silent for unregistered phones by default", async () => {
    const { userApi, handle } = setup(parserReturning(null));
    userApi.registered = false;

    expect(await handle(PHONE, "hola")).toBeNull();
  });

  it("tells unregistered users to sign up when enabled", async () => {
    const { userApi, handle } = setup(parserReturning(null), true);
    userApi.registered = false;

    expect(await handle(PHONE, "hola")).toContain("no está registrado");
  });

  it("finds users registered without the country code and remembers it", async () => {
    const { userApi, botApi, handle } = setup(parserReturning(null));
    userApi.registeredPhones = ["995305303"];

    expect(await handle("51995305303", "ayuda")).toBe(HELP_REPLY);
    expect(await handle("51995305303", "saldo")).toContain("Aún no tienes cuentas");
    expect(botApi.phones).toEqual(["51995305303", "995305303", "995305303"]);
  });

  it("stays silent when neither phone format is registered", async () => {
    const { userApi, handle } = setup(parserReturning(null));
    userApi.registeredPhones = ["999999999"];

    expect(await handle("51995305303", "ayuda")).toBeNull();
  });

  it("answers commands without calling the AI", async () => {
    const parser = parserReturning(null);
    const { userApi, handle } = setup(parser);
    userApi.accounts = [makeAccount({ name: "Yape", balance: 13450 }), makeAccount({ name: "BCP", balance: 6550 })];

    expect(await handle(PHONE, "Ayuda")).toBe(HELP_REPLY);
    const balance = await handle(PHONE, "saldo");
    expect(balance).toContain("Yape");
    expect(balance).toMatch(/Total:\* S\/\s?200\.00/);
    expect(parser.calls).toEqual([]);
  });

  it("creates the category and a cash account when they do not exist", async () => {
    const { userApi, handle } = setup(parserReturning(expenseIntent({ date: "2026-11-22", description: "almuerzo" })));

    const reply = await handle(PHONE, "gaste 5 soles ayer en comido");

    expect(userApi.categories).toEqual([expect.objectContaining({ name: "Comida", type: "expense" })]);
    expect(userApi.accounts).toEqual([expect.objectContaining({ name: "Efectivo", type: "cash" })]);
    const [created] = userApi.transactions;
    expect(created).toMatchObject({ type: "expense", amount: 500, description: "almuerzo" });
    expect(new Date(created!.occurredAt).getDate()).toBe(22);
    expect(reply).toContain("Gasto registrado");
    expect(reply).toContain("Creé la categoría *Comida*");
    expect(reply).toContain("Creé la cuenta *Efectivo*");
  });

  it("reuses an existing category and account ignoring case and accents", async () => {
    const { userApi, handle } = setup(parserReturning(expenseIntent({ category: "comida", account: "yape" })));
    const yape = makeAccount({ name: "Yape" });
    const food = makeCategory({ name: "Comida" });
    userApi.accounts = [yape];
    userApi.categories = [food];

    const reply = await handle(PHONE, "gasté 5 en comida con yape");

    expect(userApi.accounts).toHaveLength(1);
    expect(userApi.categories).toHaveLength(1);
    expect(userApi.transactions[0]).toMatchObject({ accountId: yape.id, categoryId: food.id });
    expect(reply).not.toContain("Creé");
  });

  it("does not reuse a category of the other type", async () => {
    const { userApi, handle } = setup(
      parserReturning({ action: "create_transaction", transaction: { type: "income", amount: 3500, category: "Sueldo" } }),
    );
    userApi.accounts = [makeAccount()];
    userApi.categories = [makeCategory({ name: "Sueldo", type: "expense" })];

    await handle(PHONE, "me pagaron 3500 de sueldo");

    expect(userApi.categories.filter((category) => category.type === "income")).toHaveLength(1);
  });

  it("creates the destination account of a transfer", async () => {
    const { userApi, handle } = setup(
      parserReturning({
        action: "create_transaction",
        transaction: { type: "transfer", amount: 200, account: "BCP", destinationAccount: "Efectivo" },
      }),
    );
    const bcp = makeAccount({ name: "BCP", type: "bank" });
    userApi.accounts = [bcp];

    const reply = await handle(PHONE, "retiré 200 del bcp");

    const cash = userApi.accounts.find((account) => account.name === "Efectivo");
    expect(cash?.type).toBe("cash");
    expect(userApi.transactions[0]).toMatchObject({
      type: "transfer",
      accountId: bcp.id,
      destinationAccountId: cash?.id,
      categoryId: null,
    });
    expect(reply).toContain("BCP → Efectivo");
  });

  it("asks for the destination when a transfer has none", async () => {
    const { userApi, handle } = setup(
      parserReturning({ action: "create_transaction", transaction: { type: "transfer", amount: 200, account: "BCP" } }),
    );
    userApi.accounts = [makeAccount({ name: "BCP" })];

    expect(await handle(PHONE, "transferí 200")).toContain("¿A qué cuenta");
    expect(userApi.transactions).toHaveLength(0);
  });

  it("refuses to use a deactivated account", async () => {
    const { userApi, handle } = setup(parserReturning(expenseIntent({ account: "Yape" })));
    userApi.accounts = [makeAccount({ name: "Yape", isActive: false })];

    expect(await handle(PHONE, "gasté 5 con yape")).toContain("está desactivada");
    expect(userApi.transactions).toHaveLength(0);
  });

  it("uses the account of the latest movement when none is mentioned", async () => {
    const { userApi, handle } = setup(parserReturning(expenseIntent()));
    const yape = makeAccount({ name: "Yape" });
    const bcp = makeAccount({ name: "BCP" });
    userApi.accounts = [yape, bcp];
    userApi.categories = [makeCategory()];
    await userApi.createTransaction({
      type: "expense",
      amount: 100,
      accountId: bcp.id,
      destinationAccountId: null,
      categoryId: userApi.categories[0]!.id,
      description: null,
      occurredAt: NOW.toISOString(),
    });

    await handle(PHONE, "gasté 5 en comida");

    expect(userApi.transactions[0]?.accountId).toBe(bcp.id);
  });

  it("deletes the last movement registered in the session", async () => {
    const { userApi, handle } = setup(parserReturning(expenseIntent()));
    userApi.accounts = [makeAccount()];

    expect(await handle(PHONE, "borrar")).toContain("No tengo un movimiento");
    await handle(PHONE, "gasté 5 en comida");
    const id = userApi.transactions[0]!.id;

    expect(await handle(PHONE, "borrar")).toContain("Borré el gasto");
    expect(userApi.deleted).toEqual([id]);
  });

  it("falls back to the simple format when the AI fails", async () => {
    const { userApi, handle } = setup(failingParser);
    userApi.accounts = [makeAccount({ name: "Yape" })];

    const reply = await handle(PHONE, "gasto 15.50 comida yape almuerzo");

    expect(userApi.transactions[0]).toMatchObject({ amount: 1550, description: "almuerzo" });
    expect(reply).toContain("Gasto registrado");
    expect(await handle(PHONE, "ayer me compré unas zapatillas")).toBe(AI_UNAVAILABLE_HINT);
  });

  it("returns the AI reply for unknown messages", async () => {
    const { handle } = setup(parserReturning({ action: "unknown", reply: "Solo ayudo con tus finanzas 🙂" }));
    expect(await handle(PHONE, "¿quién ganó el partido?")).toBe("Solo ayudo con tus finanzas 🙂");
  });

  it("shows the API message when saving fails", async () => {
    const { userApi, handle } = setup(parserReturning(expenseIntent()));
    userApi.accounts = [makeAccount()];
    const { apiError } = await import("../test/FakeApi.js");
    userApi.createTransactionError = apiError(422, { message: "La cuenta está inactiva" });

    expect(await handle(PHONE, "gasté 5")).toBe("No pude completarlo: La cuenta está inactiva");
  });
});
