import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFoundPage = () => (
  <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4 text-center">
    <p className="text-6xl font-bold text-muted-foreground">404</p>
    <h1 className="text-xl font-semibold">Página no encontrada</h1>
    <p className="text-sm text-muted-foreground">La dirección que buscas no existe o fue movida.</p>
    <Button asChild>
      <Link to="/">Volver al inicio</Link>
    </Button>
  </div>
);

export default NotFoundPage;
