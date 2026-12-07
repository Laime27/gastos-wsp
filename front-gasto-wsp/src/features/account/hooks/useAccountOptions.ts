import { useQuery } from "@tanstack/react-query";
import { listAllAccounts } from "../services/AccountService";

export const useAccountOptions = () => {
  const query = useQuery({ queryKey: ["accounts", "all"], queryFn: listAllAccounts });
  const accounts = query.data ?? [];

  return {
    accounts,
    options: accounts.map((account) => ({ value: String(account.id), label: account.name })),
    activeOptions: accounts
      .filter((account) => account.isActive)
      .map((account) => ({ value: String(account.id), label: account.name })),
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
};
