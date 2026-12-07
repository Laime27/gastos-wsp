import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import type { CategoryType } from "../types/CategoryType";
import { CategorySchema, type CategoryFormData } from "../validations/CategoryValidation";

const EMPTY_CATEGORY: CategoryFormData = { name: "", type: "expense" };

export const useCategoryForm = (
  selected: CategoryType | null,
  isOpen: boolean,
  onSubmit: (form: CategoryFormData) => Promise<void>,
) => {
  const form = useForm<CategoryFormData>({
    resolver: zodResolver(CategorySchema),
    defaultValues: EMPTY_CATEGORY,
  });

  useEffect(() => {
    if (!isOpen) return;
    form.reset(selected ? { name: selected.name, type: selected.type } : EMPTY_CATEGORY);
  }, [isOpen, selected, form]);

  const submit = form.handleSubmit(async (values) => {
    await onSubmit(values).catch(() => undefined);
  });

  return { form, submit };
};
