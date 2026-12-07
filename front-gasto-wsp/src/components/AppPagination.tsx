import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PaginationGroup } from "@/hooks/usePaginatedQuery";

interface AppPaginationProps {
  pagination: PaginationGroup;
}

export const AppPagination = ({ pagination }: AppPaginationProps) => {
  if (pagination.totalPages <= 1) return null;

  return (
    <nav aria-label="Paginación" className="flex items-center justify-between gap-2 pt-4">
      <p className="text-sm text-muted-foreground">
        Página {pagination.page} de {pagination.totalPages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={pagination.previous}
          disabled={pagination.page <= 1}
        >
          <ChevronLeft />
          Anterior
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={pagination.next}
          disabled={pagination.page >= pagination.totalPages}
        >
          Siguiente
          <ChevronRight />
        </Button>
      </div>
    </nav>
  );
};
