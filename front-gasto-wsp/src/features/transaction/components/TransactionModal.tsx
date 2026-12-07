import { Controller } from "react-hook-form";
import { FormField } from "@/components/FormField";
import { MoneyInput } from "@/components/MoneyInput";
import { OptionSelect } from "@/components/OptionSelect";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useTransactionContext } from "../context/TransactionContext";
import { useTransactionForm } from "../hooks/useTransactionForm";
import { TRANSACTION_KIND_LABELS, TRANSACTION_KINDS, type TransactionKind } from "../types/TransactionType";

export const TransactionModal = () => {
  const { modal } = useTransactionContext();
  const transactionForm = useTransactionForm(modal.selected, modal.isOpen, modal.submit);
  const { form } = transactionForm;
  const errors = form.formState.errors;

  return (
    <Dialog open={modal.isOpen} onOpenChange={(open) => !open && modal.close()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{modal.selected ? "Editar movimiento" : "Nuevo movimiento"}</DialogTitle>
          <DialogDescription>Registra un gasto, un ingreso o una transferencia entre tus cuentas.</DialogDescription>
        </DialogHeader>
        <form onSubmit={transactionForm.submit} className="grid gap-4" noValidate>
          <Controller
            control={form.control}
            name="type"
            render={({ field }) => (
              <Tabs value={field.value} onValueChange={(value) => field.onChange(value as TransactionKind)}>
                <TabsList className="w-full">
                  {TRANSACTION_KINDS.map((kind) => (
                    <TabsTrigger key={kind} value={kind}>
                      {TRANSACTION_KIND_LABELS[kind]}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="transaction-amount" label="Monto" error={errors.amount?.message}>
              <MoneyInput id="transaction-amount" aria-invalid={!!errors.amount} {...form.register("amount")} />
            </FormField>
            <FormField id="transaction-date" label="Fecha y hora" error={errors.occurredAt?.message}>
              <Input id="transaction-date" type="datetime-local" {...form.register("occurredAt")} />
            </FormField>
          </div>
          <FormField
            id="transaction-account"
            label={transactionForm.isTransfer ? "Cuenta origen" : "Cuenta"}
            error={errors.accountId?.message}
          >
            <Controller
              control={form.control}
              name="accountId"
              render={({ field }) => (
                <OptionSelect
                  id="transaction-account"
                  value={field.value}
                  options={transactionForm.accountOptions}
                  onChange={field.onChange}
                  placeholder="Selecciona una cuenta"
                  invalid={!!errors.accountId}
                />
              )}
            />
          </FormField>
          {transactionForm.isTransfer ? (
            <FormField
              id="transaction-destination"
              label="Cuenta destino"
              error={errors.destinationAccountId?.message}
            >
              <Controller
                control={form.control}
                name="destinationAccountId"
                render={({ field }) => (
                  <OptionSelect
                    id="transaction-destination"
                    value={field.value}
                    options={transactionForm.accountOptions}
                    onChange={field.onChange}
                    placeholder="Selecciona la cuenta destino"
                    invalid={!!errors.destinationAccountId}
                  />
                )}
              />
            </FormField>
          ) : (
            <FormField id="transaction-category" label="Categoría" error={errors.categoryId?.message}>
              <Controller
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <OptionSelect
                    id="transaction-category"
                    value={field.value}
                    options={transactionForm.categoryOptions}
                    onChange={field.onChange}
                    placeholder="Selecciona una categoría"
                    invalid={!!errors.categoryId}
                  />
                )}
              />
            </FormField>
          )}
          <FormField id="transaction-description" label="Descripción" error={errors.description?.message}>
            <Textarea
              id="transaction-description"
              rows={2}
              placeholder="Almuerzo, taxi, sueldo..."
              {...form.register("description")}
            />
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={modal.close}>
              Cancelar
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
