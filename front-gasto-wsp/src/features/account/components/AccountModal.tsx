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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAccountContext } from "../context/AccountContext";
import { useAccountForm } from "../hooks/useAccountForm";
import { ACCOUNT_KIND_LABELS, ACCOUNT_KINDS } from "../types/AccountType";

const KIND_OPTIONS = ACCOUNT_KINDS.map((kind) => ({ value: kind, label: ACCOUNT_KIND_LABELS[kind] }));

export const AccountModal = () => {
  const { modal } = useAccountContext();
  const { form, submit } = useAccountForm(modal.selected, modal.isOpen, modal.submit);
  const errors = form.formState.errors;

  return (
    <Dialog open={modal.isOpen} onOpenChange={(open) => !open && modal.close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{modal.selected ? "Editar cuenta" : "Nueva cuenta"}</DialogTitle>
          <DialogDescription>Billeteras, bancos o efectivo donde mueves tu dinero.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <FormField id="account-name" label="Nombre" error={errors.name?.message}>
            <Input id="account-name" placeholder="Yape, BBVA, Efectivo..." {...form.register("name")} />
          </FormField>
          <FormField id="account-type" label="Tipo" error={errors.type?.message}>
            <Controller
              control={form.control}
              name="type"
              render={({ field }) => (
                <OptionSelect id="account-type" value={field.value} options={KIND_OPTIONS} onChange={field.onChange} />
              )}
            />
          </FormField>
          <FormField id="account-balance" label="Saldo inicial" error={errors.initialBalance?.message}>
            <MoneyInput id="account-balance" {...form.register("initialBalance")} />
          </FormField>
          <Controller
            control={form.control}
            name="isActive"
            render={({ field }) => (
              <div className="flex items-center gap-3">
                <Switch id="account-active" checked={field.value} onCheckedChange={field.onChange} />
                <Label htmlFor="account-active">Cuenta activa</Label>
              </div>
            )}
          />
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
