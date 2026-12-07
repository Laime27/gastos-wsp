import { AppPagination } from "@/components/AppPagination";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useTransactionContext } from "../context/TransactionContext";
import { TransactionFilters } from "./TransactionFilters";
import { TransactionTableBody } from "./TransactionTableBody";

export const TransactionTable = () => {
  const { pagination } = useTransactionContext();

  return (
    <Card>
      <CardContent className="grid gap-4">
        <TransactionFilters />
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader className="bg-muted/70">
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Cuenta</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Monto</TableHead>
                <TableHead className="w-24 text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TransactionTableBody />
          </Table>
        </div>
        <AppPagination pagination={pagination} />
      </CardContent>
    </Card>
  );
};
