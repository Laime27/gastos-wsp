import { ArrowRight } from "lucide-react";
import type { TransactionType } from "../types/TransactionType";

export const TransactionAccountLabel = ({ transaction }: { transaction: TransactionType }) => (
  <span className="inline-flex items-center gap-1">
    {transaction.account?.name ?? "Cuenta eliminada"}
    {transaction.type === "transfer" && (
      <>
        <ArrowRight className="size-3 text-muted-foreground" />
        {transaction.destinationAccount?.name ?? "Cuenta eliminada"}
      </>
    )}
  </span>
);
