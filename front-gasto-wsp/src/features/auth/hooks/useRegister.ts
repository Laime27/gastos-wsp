import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/errors";
import { useAuth } from "../context/AuthContext";
import { login, register } from "../services/AuthService";
import { RegisterSchema, type RegisterFormData } from "../validations/AuthValidation";

const registerAndLogin = async (form: RegisterFormData) => {
  await register(form);
  return login({ email: form.email, password: form.password });
};

export const useRegister = () => {
  const auth = useAuth();
  const navigate = useNavigate();

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { name: "", phone: "", email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: registerAndLogin,
    onSuccess: (response) => {
      auth.startSession(response);
      toast.success("Cuenta creada correctamente");
      navigate("/", { replace: true });
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo crear la cuenta")),
  });

  const submit = form.handleSubmit(async (values) => {
    await mutation.mutateAsync(values).catch(() => undefined);
  });

  return { form, submit };
};
