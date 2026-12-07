import { RowActions } from "@/components/RowActions";
import { TableStatusRows } from "@/components/TableStatusRows";
import { ToneBadge } from "@/components/ToneBadge";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useAccountContext } from "../context/AccountContext";
import { AccountKindBadge } from "./AccountKindBadge";

export const AccountTableBody = () => {
  const { data, filters, modal, removal } = useAccountContext();

  return (
    <TableBody>
      <TableStatusRows
        columns={5}
        isLoading={data.isLoading}
        isError={data.isError}
        isEmpty={data.items.length === 0}
        emptyText={filters.hasActive ? "No hay cuentas con esos filtros" : "Aún no tienes cuentas registradas"}
        onRetry={data.refetch}
      >
        {data.items.map((account) => (
          <TableRow key={account.id}>
            <TableCell className="font-medium">{account.name}</TableCell>
            <TableCell>
              <AccountKindBadge kind={account.type} />
            </TableCell>
            <TableCell
              className={cn("text-right font-medium tabular-nums", account.balance < 0 && "text-destructive")}
            >
              {formatMoney(account.balance)}
            </TableCell>
            <TableCell>
              <ToneBadge tone={account.isActive ? "success" : "neutral"}>
                {account.isActive ? "Activa" : "Inactiva"}
              </ToneBadge>
            </TableCell>
            <TableCell>
              <RowActions
                label={account.name}
                onEdit={() => modal.openEdit(account)}
                onDelete={() => removal.ask(account)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableStatusRows>
    </TableBody>
  );
};
