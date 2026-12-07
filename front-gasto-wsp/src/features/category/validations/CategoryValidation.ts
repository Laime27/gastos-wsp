import { z } from "zod";
import { CATEGORY_KINDS } from "../types/CategoryType";

export const CategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(100, "El nombre no puede tener más de 100 caracteres"),
  type: z.enum(CATEGORY_KINDS, "Selecciona si es de gasto o de ingreso"),
});

export type CategoryFormData = z.infer<typeof CategorySchema>;
