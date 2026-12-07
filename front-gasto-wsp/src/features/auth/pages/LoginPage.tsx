import { Link } from "react-router-dom";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthCard } from "../components/AuthCard";
import { useLogin } from "../hooks/useLogin";

const LoginPage = () => {
  const { form, submit } = useLogin();
  const errors = form.formState.errors;

  return (
    <AuthCard
      title="Iniciar sesión"
      description="Ingresa con tu email y contraseña"
      footer={
        <span>
          ¿No tienes cuenta?{" "}
          <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">
            Regístrate
          </Link>
        </span>
      }
    >
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
        </FormField>
        <FormField id="password" label="Contraseña" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            {...form.register("password")}
          />
        </FormField>
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Ingresando..." : "Ingresar"}
        </Button>
      </form>
    </AuthCard>
  );
};

export default LoginPage;
