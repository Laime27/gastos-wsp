import { Link } from "react-router-dom";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TransactionAccountLabel } from "@/features/transaction/components/TransactionAccountLabel";
import { amountTone, formatSignedAmount } from "@/features/transaction/utils/TransactionAmount";
import { formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import { useDashboardContext } from "../context/DashboardContext";

const RecentContent = () => {
  const { recent } = useDashboardContext();

  if (recent.isLoading) {
    return Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-12 w-full" />);
  }
  if (recent.isError) return <ErrorState onRetry={recent.refetch} />;
  if (recent.items.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Aún no registras movimientos. Anota uno aquí o escríbele al bot de WhatsApp.
      </p>
    );
  }

  return recent.items.map((transaction) => (
    <div key={transaction.id} className="flex items-center justify-between gap-3 border-b py-2 last:border-0">
      <div className="grid min-w-0 gap-0.5">
        <span className="truncate font-medium">
          {transaction.description || transaction.category?.name || "Movimiento"}
        </span>
        <span className="text-xs text-muted-foreground">
          {formatDateTime(transaction.occurredAt)} · <TransactionAccountLabel transaction={transaction} />
        </span>
      </div>
      <span className={cn("font-semibold whitespace-nowrap tabular-nums", amountTone(transaction.type))}>
        {formatSignedAmount(transaction.type, transaction.amount)}
      </span>
    </div>
  ));
};

export const DashboardRecent = () => (
  <Card>
    <CardHeader>
      <CardTitle>Últimos movimientos</CardTitle>
      <CardDescription>Lo más reciente que registraste</CardDescription>
      <CardAction>
        <Button asChild variant="ghost" size="sm">
          <Link to="/transactions">Ver todos</Link>
        </Button>
      </CardAction>
    </CardHeader>
    <CardContent>
      <RecentContent />
    </CardContent>
  </Card>
);
