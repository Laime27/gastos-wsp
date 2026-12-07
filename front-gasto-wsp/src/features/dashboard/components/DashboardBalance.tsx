import { Wallet } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/money";
import { useDashboardContext } from "../context/DashboardContext";

export const DashboardBalance = () => {
  const { accounts } = useDashboardContext();

  return (
    <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-emerald-500 via-teal-600 to-cyan-700 p-6 text-white shadow-lg shadow-teal-900/15">
      <div className="absolute -top-16 -right-16 size-48 rounded-full bg-white/10" />
      <div className="absolute -bottom-20 right-24 size-40 rounded-full bg-white/5" />
      <div className="relative flex items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
          <Wallet className="size-6" />
        </span>
        <div className="grid gap-1">
          <span className="text-sm text-white/80">Saldo total en cuentas activas</span>
          {accounts.isLoading ? (
            <Skeleton className="h-9 w-44 bg-white/20" />
          ) : (
            <span className="text-3xl font-semibold tabular-nums md:text-4xl">{formatMoney(accounts.total)}</span>
          )}
          <span className="text-xs text-white/70">
            {accounts.items.length} {accounts.items.length === 1 ? "cuenta activa" : "cuentas activas"}
          </span>
        </div>
      </div>
    </section>
  );
};
