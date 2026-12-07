import { LoginSchema, RegisterSchema } from "../validations/AuthValidation";

const firstMessage = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.error?.issues[0]?.message;

describe("AuthValidation", () => {
  it("accepts a valid registration", () => {
    const result = RegisterSchema.safeParse({
      name: "Ana",
      phone: "51987654321",
      email: "ana@example.com",
      password: "secreto123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a phone with spaces or symbols", () => {
    const result = RegisterSchema.safeParse({
      name: "Ana",
      phone: "+51 987 654 321",
      email: "ana@example.com",
      password: "secreto123",
    });
    expect(firstMessage(result)).toBe("Escribe solo los números, sin espacios, ej. 995305303");
  });

  it("rejects a short password", () => {
    const result = RegisterSchema.safeParse({
      name: "Ana",
      phone: "51987654321",
      email: "ana@example.com",
      password: "123",
    });
    expect(firstMessage(result)).toBe("La contraseña debe tener al menos 8 caracteres");
  });

  it("requires the name", () => {
    const result = RegisterSchema.safeParse({
      name: " ",
      phone: "51987654321",
      email: "ana@example.com",
      password: "secreto123",
    });
    expect(firstMessage(result)).toBe("El nombre es obligatorio");
  });

  it("validates the login email and password", () => {
    expect(firstMessage(LoginSchema.safeParse({ email: "", password: "x" }))).toBe("El email es obligatorio");
    expect(firstMessage(LoginSchema.safeParse({ email: "ana", password: "x" }))).toBe("Ingresa un email válido");
    expect(firstMessage(LoginSchema.safeParse({ email: "ana@example.com", password: "" }))).toBe(
      "La contraseña es obligatoria",
    );
  });
});
