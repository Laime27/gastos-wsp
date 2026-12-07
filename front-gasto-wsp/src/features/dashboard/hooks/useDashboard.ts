import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useAccountOptions } from "@/features/account/hooks/useAccountOptions";
import { listTransactions } from "@/features/transaction/services/TransactionService";
import { totalBalance } from "../utils/DashboardSummary";

const RECENT_LIMIT = 5;

export const useDashboard = () => {
  const auth = useAuth();
  const accountOptions = useAccountOptions();
  const recentQuery = useQuery({
    queryKey: ["transactions", "recent"],
    queryFn: () => listTransactions(1, {}, RECENT_LIMIT),
  });

  const activeAccounts = accountOptions.accounts.filter((account) => account.isActive);

  const accounts = {
    items: activeAccounts,
    total: totalBalance(accountOptions.accounts),
    isLoading: accountOptions.isLoading,
    isError: accountOptions.isError,
    refetch: accountOptions.refetch,
  };

  const recent = {
    items: recentQuery.data?.data ?? [],
    isLoading: recentQuery.isLoading,
    isError: recentQuery.isError,
    refetch: recentQuery.refetch,
  };

  return { userName: auth.user?.name ?? "", accounts, recent };
};
