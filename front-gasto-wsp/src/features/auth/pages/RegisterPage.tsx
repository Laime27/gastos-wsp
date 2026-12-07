import { Link } from "react-router-dom";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthCard } from "../components/AuthCard";
import { useRegister } from "../hooks/useRegister";

const RegisterPage = () => {
  const { form, submit } = useRegister();
  const errors = form.formState.errors;

  return (
    <AuthCard
      title="Crear cuenta"
      description="Registra tu número de WhatsApp para anotar gastos desde el chat"
      footer={
        <span>
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            Inicia sesión
          </Link>
        </span>
      }
    >
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <FormField id="name" label="Nombre" error={errors.name?.message}>
          <Input id="name" autoComplete="name" {...form.register("name")} />
        </FormField>
        <FormField id="phone" label="Teléfono (WhatsApp)" error={errors.phone?.message}>
          <Input
            id="phone"
            inputMode="numeric"
            placeholder="995305303"
            autoComplete="tel"
            {...form.register("phone")}
          />
        </FormField>
        <FormField id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
        </FormField>
        <FormField id="password" label="Contraseña" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            {...form.register("password")}
          />
        </FormField>
        <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Guardando..." : "Crear cuenta"}
        </Button>
      </form>
    </AuthCard>
  );
};

export default RegisterPage;
