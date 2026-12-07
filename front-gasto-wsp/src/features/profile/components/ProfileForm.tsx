import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileContext } from "../context/ProfileContext";

export const ProfileForm = () => {
  const profile = useProfileContext();
  const { form } = profile;
  const errors = form.formState.errors;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos personales</CardTitle>
        <CardDescription>El teléfono es el número de WhatsApp con el que hablas con el bot.</CardDescription>
      </CardHeader>
      <CardContent>
        {profile.isLoading ? (
          <div className="grid gap-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : (
          <form onSubmit={profile.submit} className="grid gap-4 sm:grid-cols-2" noValidate>
            <FormField id="profile-name" label="Nombre" error={errors.name?.message}>
              <Input id="profile-name" autoComplete="name" {...form.register("name")} />
            </FormField>
            <FormField id="profile-phone" label="Teléfono (WhatsApp)" error={errors.phone?.message}>
              <Input id="profile-phone" inputMode="numeric" {...form.register("phone")} />
            </FormField>
            <FormField id="profile-email" label="Email" error={errors.email?.message}>
              <Input id="profile-email" type="email" autoComplete="email" {...form.register("email")} />
            </FormField>
            <FormField id="profile-password" label="Nueva contraseña" error={errors.password?.message}>
              <Input
                id="profile-password"
                type="password"
                autoComplete="new-password"
                placeholder="Déjalo vacío para no cambiarla"
                {...form.register("password")}
              />
            </FormField>
            <div className="sm:col-span-2 sm:flex sm:justify-end">
              <Button type="submit" className="w-full sm:w-auto" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Guardando..." : "Guardar cambios"}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
};
