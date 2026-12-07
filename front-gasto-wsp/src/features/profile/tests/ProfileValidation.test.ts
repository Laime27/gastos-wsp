import { toProfilePayload } from "../services/ProfileService";
import { ProfileSchema } from "../validations/ProfileValidation";

const valid = { name: "Ana", phone: "51987654321", email: "ana@example.com", password: "" };

describe("ProfileValidation", () => {
  it("allows leaving the password empty", () => {
    expect(ProfileSchema.safeParse(valid).success).toBe(true);
  });

  it("validates a new password when it is filled", () => {
    const result = ProfileSchema.safeParse({ ...valid, password: "corta" });
    expect(result.error?.issues[0]?.message).toBe("La contraseña debe tener al menos 8 caracteres");
  });

  it("only sends the password when it changes", () => {
    expect(toProfilePayload(valid)).not.toHaveProperty("password");
    expect(toProfilePayload({ ...valid, password: "nueva1234" })).toHaveProperty("password", "nueva1234");
  });
});
