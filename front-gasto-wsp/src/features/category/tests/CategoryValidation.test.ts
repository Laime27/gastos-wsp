import { CategorySchema } from "../validations/CategoryValidation";

describe("CategoryValidation", () => {
  it("accepts a valid category", () => {
    expect(CategorySchema.safeParse({ name: "Comida", type: "expense" }).success).toBe(true);
  });

  it("requires the name", () => {
    const result = CategorySchema.safeParse({ name: "  ", type: "expense" });
    expect(result.error?.issues[0]?.message).toBe("El nombre es obligatorio");
  });

  it("rejects an unknown type", () => {
    const result = CategorySchema.safeParse({ name: "Comida", type: "transfer" });
    expect(result.error?.issues[0]?.message).toBe("Selecciona si es de gasto o de ingreso");
  });
});
