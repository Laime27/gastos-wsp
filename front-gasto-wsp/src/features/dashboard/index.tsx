import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { DashboardAccounts } from "./components/DashboardAccounts";
import { DashboardBalance } from "./components/DashboardBalance";
import { DashboardRecent } from "./components/DashboardRecent";
import { DashboardProvider, useDashboardContext } from "./context/DashboardContext";

const DashboardScreen = () => {
  const { userName } = useDashboardContext();

  return (
    <div className="grid gap-6">
      <PageHeader
        title={userName ? `Hola, ${userName}` : "Inicio"}
        description="Un resumen de tus cuentas y tus últimos movimientos."
        actions={
          <Button asChild>
            <Link to="/transactions">
              <Plus />
              Registrar movimiento
            </Link>
          </Button>
        }
      />
      <DashboardBalance />
      <div className="grid gap-6 lg:grid-cols-2">
        <DashboardAccounts />
        <DashboardRecent />
      </div>
    </div>
  );
};

const Dashboard = () => (
  <DashboardProvider>
    <DashboardScreen />
  </DashboardProvider>
);

export default Dashboard;
