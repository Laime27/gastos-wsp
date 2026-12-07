import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

interface TableStatusRowsProps {
  columns: number;
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  emptyText: string;
  onRetry: () => void;
  children: ReactNode;
}

const StatusRow = ({ columns, children }: { columns: number; children: ReactNode }) => (
  <TableRow>
    <TableCell colSpan={columns} className="h-24 text-center text-muted-foreground">
      {children}
    </TableCell>
  </TableRow>
);

export const TableStatusRows = ({
  columns,
  isLoading,
  isError,
  isEmpty,
  emptyText,
  onRetry,
  children,
}: TableStatusRowsProps) => {
  if (isLoading) {
    return Array.from({ length: 5 }, (_, row) => (
      <TableRow key={row}>
        {Array.from({ length: columns }, (_, cell) => (
          <TableCell key={cell}>
            <Skeleton className="h-5 w-full" />
          </TableCell>
        ))}
      </TableRow>
    ));
  }

  if (isError) {
    return (
      <StatusRow columns={columns}>
        <div className="flex flex-col items-center gap-2">
          <span>No se pudo cargar la información</span>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Reintentar
          </Button>
        </div>
      </StatusRow>
    );
  }

  if (isEmpty) return <StatusRow columns={columns}>{emptyText}</StatusRow>;

  return children;
};
