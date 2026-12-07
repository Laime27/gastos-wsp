import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useAccountOptions } from "@/features/account/hooks/useAccountOptions";
import { useCategoryOptions } from "@/features/category/hooks/useCategoryOptions";
import { toDateTimeLocal } from "@/lib/date";
import { centsToInput } from "@/lib/money";
import type { TransactionType } from "../types/TransactionType";
import { TransactionSchema, type TransactionFormData } from "../validations/TransactionValidation";

const emptyTransaction = (): TransactionFormData => ({
  type: "expense",
  amount: "",
  accountId: "",
  destinationAccountId: "",
  categoryId: "",
  description: "",
  occurredAt: toDateTimeLocal(new Date()),
});

const toFormData = (transaction: TransactionType | null): TransactionFormData =>
  transaction
    ? {
        type: transaction.type,
        amount: centsToInput(transaction.amount),
        accountId: String(transaction.accountId),
        destinationAccountId: transaction.destinationAccountId ? String(transaction.destinationAccountId) : "",
        categoryId: transaction.categoryId ? String(transaction.categoryId) : "",
        description: transaction.description ?? "",
        occurredAt: toDateTimeLocal(new Date(transaction.occurredAt)),
      }
    : emptyTransaction();

export const useTransactionForm = (
  selected: TransactionType | null,
  isOpen: boolean,
  onSubmit: (form: TransactionFormData) => Promise<void>,
) => {
  const form = useForm<TransactionFormData>({
    resolver: zodResolver(TransactionSchema),
    defaultValues: emptyTransaction(),
  });

  const type = useWatch({ control: form.control, name: "type" });
  const categoryId = useWatch({ control: form.control, name: "categoryId" });
  const isTransfer = type === "transfer";

  const accounts = useAccountOptions();
  const categories = useCategoryOptions(isTransfer ? "" : type);

  useEffect(() => {
    if (isOpen) form.reset(toFormData(selected));
  }, [isOpen, selected, form]);

  useEffect(() => {
    if (!categoryId || categories.isLoading) return;
    const stillValid = categories.options.some((option) => option.value === categoryId);
    if (isTransfer || !stillValid) form.setValue("categoryId", "");
  }, [categoryId, isTransfer, categories.options, categories.isLoading, form]);

  const submit = form.handleSubmit(async (values) => {
    await onSubmit(values).catch(() => undefined);
  });

  return {
    form,
    submit,
    isTransfer,
    accountOptions: accounts.activeOptions,
    categoryOptions: categories.options,
  };
};
