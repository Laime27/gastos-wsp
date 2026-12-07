import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "./components/ProfileForm";
import { ProfileProvider, useProfileContext } from "./context/ProfileContext";

const ProfileScreen = () => {
  const { removal } = useProfileContext();

  return (
    <div className="grid gap-6">
      <PageHeader title="Mi perfil" description="Actualiza tus datos de acceso." />
      <ProfileForm />
      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle>Eliminar mi cuenta</CardTitle>
          <CardDescription>
            Se cerrará tu sesión y el bot de WhatsApp dejará de reconocer tu número.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => removal.ask(true)}>
            Eliminar mi cuenta
          </Button>
        </CardContent>
      </Card>
      <ConfirmDialog
        open={removal.isOpen}
        title="Eliminar mi cuenta"
        description="¿Seguro que quieres eliminar tu cuenta? Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        isPending={removal.isPending}
        onConfirm={removal.confirm}
        onCancel={removal.cancel}
      />
    </div>
  );
};

const Profile = () => (
  <ProfileProvider>
    <ProfileScreen />
  </ProfileProvider>
);

export default Profile;
