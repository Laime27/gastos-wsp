import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export const ErrorState = ({ message = "No se pudo cargar la información", onRetry }: ErrorStateProps) => (
  <div className="flex flex-col items-center gap-2 py-6 text-sm text-muted-foreground">
    <span>{message}</span>
    <Button variant="outline" size="sm" onClick={onRetry}>
      Reintentar
    </Button>
  </div>
);
