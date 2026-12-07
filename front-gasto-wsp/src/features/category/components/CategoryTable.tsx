import { AppPagination } from "@/components/AppPagination";
import { FilterSelect } from "@/components/FilterSelect";
import { SearchInput } from "@/components/SearchInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCategoryContext } from "../context/CategoryContext";
import { CATEGORY_KIND_LABELS, CATEGORY_KINDS } from "../types/CategoryType";
import { CategoryTableBody } from "./CategoryTableBody";

const KIND_OPTIONS = CATEGORY_KINDS.map((kind) => ({ value: kind, label: CATEGORY_KIND_LABELS[kind] }));

export const CategoryTable = () => {
  const { filters, pagination } = useCategoryContext();

  return (
    <Card>
      <CardContent className="grid gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <SearchInput value={filters.search} onChange={filters.setSearch} placeholder="Buscar categoría" />
          <FilterSelect label="Tipo" value={filters.type} options={KIND_OPTIONS} onChange={filters.setType} />
          {filters.hasActive && (
            <Button variant="ghost" onClick={filters.clear}>
              Limpiar filtros
            </Button>
          )}
        </div>
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader className="bg-muted/70">
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Creada</TableHead>
                <TableHead className="w-24 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <CategoryTableBody />
          </Table>
        </div>
        <AppPagination pagination={pagination} />
      </CardContent>
    </Card>
  );
};
