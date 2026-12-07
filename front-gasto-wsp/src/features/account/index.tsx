import { Plus } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { AccountModal } from "./components/AccountModal";
import { AccountTable } from "./components/AccountTable";
import { AccountProvider, useAccountContext } from "./context/AccountContext";

const AccountScreen = () => {
  const { modal, removal } = useAccountContext();

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Cuentas"
        description="El saldo se calcula con el saldo inicial y tus movimientos."
        actions={
          <Button onClick={modal.openCreate}>
            <Plus />
            Nueva cuenta
          </Button>
        }
      />
      <AccountTable />
      <AccountModal />
      <ConfirmDialog
        open={removal.isOpen}
        title="Eliminar cuenta"
        description={`¿Seguro que quieres eliminar "${removal.target?.name ?? ""}"? Esta acción no se puede deshacer.`}
        isPending={removal.isPending}
        onConfirm={removal.confirm}
        onCancel={removal.cancel}
      />
    </div>
  );
};

const Account = () => (
  <AccountProvider>
    <AccountScreen />
  </AccountProvider>
);

export default Account;
