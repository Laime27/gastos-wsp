import { z } from "zod";
import { emailField, nameField, passwordField, phoneField } from "@/features/auth/validations/AuthValidation";

export const ProfileSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: emailField,
  password: z.union([z.literal(""), passwordField]),
});

export type ProfileFormData = z.infer<typeof ProfileSchema>;
