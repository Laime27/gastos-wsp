import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors";
import { deleteProfile, updateProfile } from "../services/ProfileService";

export const useUpdateProfile = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (user) => {
      toast.success("Perfil actualizado correctamente");
      queryClient.setQueryData(["me"], user);
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo actualizar el perfil")),
  });
};

export const useDeleteProfile = (onSuccess?: () => void) =>
  useMutation({
    mutationFn: deleteProfile,
    onSuccess: () => {
      toast.success("Tu cuenta fue eliminada");
      onSuccess?.();
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo eliminar tu cuenta")),
  });
