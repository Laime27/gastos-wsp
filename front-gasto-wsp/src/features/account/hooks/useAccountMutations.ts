import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors";
import { createAccount, deleteAccount, updateAccount } from "../services/AccountService";
import type { AccountFormData } from "../validations/AccountValidation";

const useInvalidateAccounts = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["accounts"] });
};

export const useCreateAccount = (onSuccess?: () => void) => {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: createAccount,
    onSuccess: () => {
      toast.success("Cuenta creada correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo crear la cuenta")),
  });
};

export const useUpdateAccount = (onSuccess?: () => void) => {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: ({ id, form }: { id: number; form: AccountFormData }) => updateAccount(id, form),
    onSuccess: () => {
      toast.success("Cuenta actualizada correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo actualizar la cuenta")),
  });
};

export const useDeleteAccount = (onSuccess?: () => void) => {
  const invalidate = useInvalidateAccounts();
  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      toast.success("Cuenta eliminada correctamente");
      invalidate();
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo eliminar la cuenta")),
  });
};
