import { RowActions } from "@/components/RowActions";
import { TableStatusRows } from "@/components/TableStatusRows";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useTransactionContext } from "../context/TransactionContext";
import { amountTone, formatSignedAmount } from "../utils/TransactionAmount";
import { TransactionAccountLabel } from "./TransactionAccountLabel";
import { TransactionKindBadge } from "./TransactionKindBadge";

export const TransactionTableBody = () => {
  const { data, filters, modal, removal } = useTransactionContext();

  return (
    <TableBody>
      <TableStatusRows
        columns={6}
        isLoading={data.isLoading}
        isError={data.isError}
        isEmpty={data.items.length === 0}
        emptyText={filters.hasActive ? "No hay movimientos con esos filtros" : "Aún no registras movimientos"}
        onRetry={data.refetch}
      >
        {data.items.map((transaction) => (
          <TableRow key={transaction.id}>
            <TableCell className="whitespace-nowrap text-muted-foreground">
              {formatDateTime(transaction.occurredAt)}
            </TableCell>
            <TableCell>
              <div className="font-medium">{transaction.description || "Sin descripción"}</div>
              <div className="text-xs text-muted-foreground">
                {transaction.category?.name ?? (transaction.type === "transfer" ? "Entre cuentas" : "")}
              </div>
            </TableCell>
            <TableCell>
              <TransactionAccountLabel transaction={transaction} />
            </TableCell>
            <TableCell>
              <TransactionKindBadge kind={transaction.type} />
            </TableCell>
            <TableCell
              className={cn("text-right font-medium whitespace-nowrap tabular-nums", amountTone(transaction.type))}
            >
              {formatSignedAmount(transaction.type, transaction.amount)}
            </TableCell>
            <TableCell>
              <RowActions
                label={transaction.description || "movimiento"}
                onEdit={() => modal.openEdit(transaction)}
                onDelete={() => removal.ask(transaction)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableStatusRows>
    </TableBody>
  );
};
