import { Link } from "react-router-dom";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountKindBadge } from "@/features/account/components/AccountKindBadge";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useDashboardContext } from "../context/DashboardContext";

const AccountsContent = () => {
  const { accounts } = useDashboardContext();

  if (accounts.isLoading) {
    return Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-12 w-full" />);
  }
  if (accounts.isError) return <ErrorState onRetry={accounts.refetch} />;
  if (accounts.items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-6 text-sm text-muted-foreground">
        Aún no tienes cuentas activas
        <Button asChild size="sm">
          <Link to="/accounts">Crear cuenta</Link>
        </Button>
      </div>
    );
  }

  return accounts.items.map((account) => (
    <div key={account.id} className="flex items-center justify-between gap-2 rounded-lg border p-3">
      <div className="grid gap-1">
        <span className="font-medium">{account.name}</span>
        <AccountKindBadge kind={account.type} />
      </div>
      <span className={cn("font-semibold tabular-nums", account.balance < 0 && "text-destructive")}>
        {formatMoney(account.balance)}
      </span>
    </div>
  ));
};

export const DashboardAccounts = () => (
  <Card>
    <CardHeader>
      <CardTitle>Mis cuentas</CardTitle>
      <CardDescription>Saldo actual de cada cuenta activa</CardDescription>
      <CardAction>
        <Button asChild variant="ghost" size="sm">
          <Link to="/accounts">Ver todas</Link>
        </Button>
      </CardAction>
    </CardHeader>
    <CardContent className="grid gap-2">
      <AccountsContent />
    </CardContent>
  </Card>
);
