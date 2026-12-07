import { Plus } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/money";
import { TransactionModal } from "./components/TransactionModal";
import { TransactionTable } from "./components/TransactionTable";
import { TransactionProvider, useTransactionContext } from "./context/TransactionContext";

const TransactionScreen = () => {
  const { modal, removal } = useTransactionContext();
  const target = removal.target;

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Movimientos"
        description="Tus gastos, ingresos y transferencias, también los que anotas por WhatsApp."
        actions={
          <Button onClick={modal.openCreate}>
            <Plus />
            Nuevo movimiento
          </Button>
        }
      />
      <TransactionTable />
      <TransactionModal />
      <ConfirmDialog
        open={removal.isOpen}
        title="Eliminar movimiento"
        description={
          target
            ? `¿Seguro que quieres eliminar "${target.description || "este movimiento"}" por ${formatMoney(target.amount)}? El saldo de la cuenta se recalculará.`
            : ""
        }
        isPending={removal.isPending}
        onConfirm={removal.confirm}
        onCancel={removal.cancel}
      />
    </div>
  );
};

const Transaction = () => (
  <TransactionProvider>
    <TransactionScreen />
  </TransactionProvider>
);

export default Transaction;
