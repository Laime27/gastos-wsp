import { Controller } from "react-hook-form";
import { FormField } from "@/components/FormField";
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
import { useCategoryContext } from "../context/CategoryContext";
import { useCategoryForm } from "../hooks/useCategoryForm";
import { CATEGORY_KIND_LABELS, CATEGORY_KINDS } from "../types/CategoryType";

const KIND_OPTIONS = CATEGORY_KINDS.map((kind) => ({ value: kind, label: CATEGORY_KIND_LABELS[kind] }));

export const CategoryModal = () => {
  const { modal } = useCategoryContext();
  const { form, submit } = useCategoryForm(modal.selected, modal.isOpen, modal.submit);
  const errors = form.formState.errors;

  return (
    <Dialog open={modal.isOpen} onOpenChange={(open) => !open && modal.close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{modal.selected ? "Editar categoría" : "Nueva categoría"}</DialogTitle>
          <DialogDescription>Agrupa tus gastos e ingresos para entender en qué se va tu dinero.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid gap-4" noValidate>
          <FormField id="category-name" label="Nombre" error={errors.name?.message}>
            <Input id="category-name" placeholder="Comida, Transporte, Sueldo..." {...form.register("name")} />
          </FormField>
          <FormField id="category-type" label="Tipo" error={errors.type?.message}>
            <Controller
              control={form.control}
              name="type"
              render={({ field }) => (
                <OptionSelect id="category-type" value={field.value} options={KIND_OPTIONS} onChange={field.onChange} />
              )}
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
