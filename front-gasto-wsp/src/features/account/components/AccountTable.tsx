import { AppPagination } from "@/components/AppPagination";
import { FilterSelect } from "@/components/FilterSelect";
import { SearchInput } from "@/components/SearchInput";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAccountContext } from "../context/AccountContext";
import { ACCOUNT_KIND_LABELS, ACCOUNT_KINDS } from "../types/AccountType";
import { AccountTableBody } from "./AccountTableBody";

const KIND_OPTIONS = ACCOUNT_KINDS.map((kind) => ({ value: kind, label: ACCOUNT_KIND_LABELS[kind] }));
const STATUS_OPTIONS = [
  { value: "true", label: "Activas" },
  { value: "false", label: "Inactivas" },
];

export const AccountTable = () => {
  const { filters, pagination } = useAccountContext();

  return (
    <Card>
      <CardContent className="grid gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <SearchInput value={filters.search} onChange={filters.setSearch} placeholder="Buscar cuenta" />
          <FilterSelect label="Tipo" value={filters.type} options={KIND_OPTIONS} onChange={filters.setType} />
          <FilterSelect
            label="Estado"
            value={filters.isActive}
            options={STATUS_OPTIONS}
            onChange={filters.setIsActive}
          />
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
                <TableHead className="text-right">Saldo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-24 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <AccountTableBody />
          </Table>
        </div>
        <AppPagination pagination={pagination} />
      </CardContent>
    </Card>
  );
};
