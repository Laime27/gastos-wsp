import { RowActions } from "@/components/RowActions";
import { TableStatusRows } from "@/components/TableStatusRows";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/date";
import { useCategoryContext } from "../context/CategoryContext";
import { CategoryKindBadge } from "./CategoryKindBadge";

export const CategoryTableBody = () => {
  const { data, filters, modal, removal } = useCategoryContext();

  return (
    <TableBody>
      <TableStatusRows
        columns={4}
        isLoading={data.isLoading}
        isError={data.isError}
        isEmpty={data.items.length === 0}
        emptyText={filters.hasActive ? "No hay categorías con esos filtros" : "Aún no tienes categorías"}
        onRetry={data.refetch}
      >
        {data.items.map((category) => (
          <TableRow key={category.id}>
            <TableCell className="font-medium">{category.name}</TableCell>
            <TableCell>
              <CategoryKindBadge kind={category.type} />
            </TableCell>
            <TableCell className="text-muted-foreground">{formatDate(category.createdAt)}</TableCell>
            <TableCell>
              <RowActions
                label={category.name}
                onEdit={() => modal.openEdit(category)}
                onDelete={() => removal.ask(category)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableStatusRows>
    </TableBody>
  );
};
