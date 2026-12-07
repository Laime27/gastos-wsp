import { z } from "zod";

export const PHONE_PATTERN = /^\d{8,15}$/;

export const nameField = z
  .string()
  .trim()
  .min(1, "El nombre es obligatorio")
  .max(120, "El nombre no puede tener más de 120 caracteres");

export const phoneField = z
  .string()
  .trim()
  .regex(PHONE_PATTERN, "Escribe solo los números, sin espacios, ej. 995305303");

export const emailField = z
  .string()
  .trim()
  .min(1, "El email es obligatorio")
  .pipe(z.email("Ingresa un email válido"));

export const passwordField = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(72, "La contraseña no puede tener más de 72 caracteres");

export const LoginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "La contraseña es obligatoria"),
});
export type LoginFormData = z.infer<typeof LoginSchema>;

export const RegisterSchema = z.object({
  name: nameField,
  phone: phoneField,
  email: emailField,
  password: passwordField,
});
export type RegisterFormData = z.infer<typeof RegisterSchema>;
