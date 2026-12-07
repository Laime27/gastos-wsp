import { FilterSelect } from "@/components/FilterSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTransactionContext } from "../context/TransactionContext";
import { TRANSACTION_KIND_LABELS, TRANSACTION_KINDS } from "../types/TransactionType";

const KIND_OPTIONS = TRANSACTION_KINDS.map((kind) => ({ value: kind, label: TRANSACTION_KIND_LABELS[kind] }));

export const TransactionFilters = () => {
  const { filters } = useTransactionContext();

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <FilterSelect label="Tipo" value={filters.type} options={KIND_OPTIONS} onChange={filters.setType} />
      <FilterSelect
        label="Cuenta"
        allLabel="Todas las cuentas"
        value={filters.accountId}
        options={filters.accountOptions}
        onChange={filters.setAccountId}
      />
      {filters.type !== "transfer" && (
        <FilterSelect
          label="Categoría"
          allLabel="Todas las categorías"
          value={filters.categoryId}
          options={filters.categoryOptions}
          onChange={filters.setCategoryId}
        />
      )}
      <Input
        type="date"
        aria-label="Desde"
        value={filters.from}
        max={filters.to || undefined}
        onChange={(event) => filters.setFrom(event.target.value)}
        className="w-full sm:w-40"
      />
      <Input
        type="date"
        aria-label="Hasta"
        value={filters.to}
        min={filters.from || undefined}
        onChange={(event) => filters.setTo(event.target.value)}
        className="w-full sm:w-40"
      />
      {filters.hasActive && (
        <Button variant="ghost" onClick={filters.clear}>
          Limpiar filtros
        </Button>
      )}
    </div>
  );
};
