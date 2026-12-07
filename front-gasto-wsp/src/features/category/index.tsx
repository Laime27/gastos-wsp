import { Plus } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { CategoryModal } from "./components/CategoryModal";
import { CategoryTable } from "./components/CategoryTable";
import { CategoryProvider, useCategoryContext } from "./context/CategoryContext";

const CategoryScreen = () => {
  const { modal, removal } = useCategoryContext();

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Categorías"
        description="Clasifica tus movimientos en gastos e ingresos."
        actions={
          <Button onClick={modal.openCreate}>
            <Plus />
            Nueva categoría
          </Button>
        }
      />
      <CategoryTable />
      <CategoryModal />
      <ConfirmDialog
        open={removal.isOpen}
        title="Eliminar categoría"
        description={`¿Seguro que quieres eliminar "${removal.target?.name ?? ""}"? Esta acción no se puede deshacer.`}
        isPending={removal.isPending}
        onConfirm={removal.confirm}
        onCancel={removal.cancel}
      />
    </div>
  );
};

const Category = () => (
  <CategoryProvider>
    <CategoryScreen />
  </CategoryProvider>
);

export default Category;
