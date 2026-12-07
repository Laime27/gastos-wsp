import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors";
import { useAuth } from "../context/AuthContext";
import { login } from "../services/AuthService";
import { LoginSchema, type LoginFormData } from "../validations/AuthValidation";

export const useLogin = () => {
  const auth = useAuth();
  const navigate = useNavigate();

  const form = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (response) => {
      auth.startSession(response);
      toast.success(`Bienvenido, ${response.user.name}`);
      navigate("/", { replace: true });
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo iniciar sesión")),
  });

  const submit = form.handleSubmit(async (values) => {
    await mutation.mutateAsync(values).catch(() => undefined);
  });

  return { form, submit };
};
