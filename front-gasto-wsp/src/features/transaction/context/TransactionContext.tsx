import { createScreenContext } from "@/lib/createScreenContext";
import { useTransaction } from "../hooks/useTransaction";

export const [TransactionProvider, useTransactionContext] = createScreenContext(
  useTransaction,
  "Transaction",
);
