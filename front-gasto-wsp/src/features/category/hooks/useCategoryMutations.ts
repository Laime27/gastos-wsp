import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors";
import { createCategory, deleteCategory, updateCategory } from "../services/CategoryService";
import type { CategoryFormData } from "../validations/CategoryValidation";

const useInvalidateCategories = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["categories"] });
};

export const useCreateCategory = (onSuccess?: () => void) => {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => {
      toast.success("Categoría creada correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo crear la categoría")),
  });
};

export const useUpdateCategory = (onSuccess?: () => void) => {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: ({ id, form }: { id: number; form: CategoryFormData }) => updateCategory(id, form),
    onSuccess: () => {
      toast.success("Categoría actualizada correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo actualizar la categoría")),
  });
};

export const useDeleteCategory = (onSuccess?: () => void) => {
  const invalidate = useInvalidateCategories();
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      toast.success("Categoría eliminada correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo eliminar la categoría")),
  });
};
