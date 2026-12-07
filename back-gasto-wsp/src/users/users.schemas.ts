import { z } from 'zod';

export const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^\d{8,15}$/,
    'El teléfono debe tener solo números, sin espacios, ej. 995305303',
  );

export const passwordSchema = z.string().min(8).max(72);

export const createUserSchema = z.object({
  name: z.string().trim().min(1).max(120),
  phone: phoneSchema,
  email: z.email().trim().toLowerCase().max(191),
  password: passwordSchema,
});
export type CreateUser = z.infer<typeof createUserSchema>;

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    phone: phoneSchema,
    email: z.email().trim().toLowerCase().max(191).nullable(),
    password: passwordSchema,
  })
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    'No hay datos para actualizar',
  );
export type UpdateUser = z.infer<typeof updateUserSchema>;
