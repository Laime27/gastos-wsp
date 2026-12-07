import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors";
import {
  createTransaction,
  deleteTransaction,
  updateTransaction,
} from "../services/TransactionService";
import type { TransactionFormData } from "../validations/TransactionValidation";

const useInvalidateTransactions = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["transactions"] }),
      queryClient.invalidateQueries({ queryKey: ["accounts"] }),
    ]);
};

export const useCreateTransaction = (onSuccess?: () => void) => {
  const invalidate = useInvalidateTransactions();
  return useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      toast.success("Movimiento registrado correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo registrar el movimiento")),
  });
};

export const useUpdateTransaction = (onSuccess?: () => void) => {
  const invalidate = useInvalidateTransactions();
  return useMutation({
    mutationFn: ({ id, form }: { id: number; form: TransactionFormData }) =>
      updateTransaction(id, form),
    onSuccess: () => {
      toast.success("Movimiento actualizado correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo actualizar el movimiento")),
  });
};

export const useDeleteTransaction = (onSuccess?: () => void) => {
  const invalidate = useInvalidateTransactions();
  return useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => {
      toast.success("Movimiento eliminado correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo eliminar el movimiento")),
  });
};
