import { toAccountPayload } from "../services/AccountService";
import { AccountSchema } from "../validations/AccountValidation";

const valid = { name: "Yape", type: "wallet", initialBalance: "150.00", isActive: true } as const;

describe("AccountValidation", () => {
  it("accepts a valid account, including a negative balance", () => {
    expect(AccountSchema.safeParse(valid).success).toBe(true);
    expect(AccountSchema.safeParse({ ...valid, initialBalance: "-20.5" }).success).toBe(true);
  });

  it("requires the name", () => {
    const result = AccountSchema.safeParse({ ...valid, name: "" });
    expect(result.error?.issues[0]?.message).toBe("El nombre es obligatorio");
  });

  it("rejects an invalid amount", () => {
    const result = AccountSchema.safeParse({ ...valid, initialBalance: "15,50" });
    expect(result.error?.issues[0]?.message).toBe("Ingresa un monto válido, ej. 150.00");
  });

  it("rejects an amount above the API limit", () => {
    const result = AccountSchema.safeParse({ ...valid, initialBalance: "30000000" });
    expect(result.error?.issues[0]?.message).toBe("El monto es demasiado grande");
  });

  it("sends the balance in cents", () => {
    expect(toAccountPayload({ ...valid, initialBalance: "150.25" })).toEqual({
      name: "Yape",
      type: "wallet",
      initialBalance: 15025,
      isActive: true,
    });
  });
});
