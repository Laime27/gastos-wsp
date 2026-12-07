import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { centsToInput } from "@/lib/money";
import type { AccountType } from "../types/AccountType";
import { AccountSchema, type AccountFormData } from "../validations/AccountValidation";

const EMPTY_ACCOUNT: AccountFormData = {
  name: "",
  type: "wallet",
  initialBalance: "0.00",
  isActive: true,
};

const toFormData = (account: AccountType | null): AccountFormData =>
  account
    ? {
        name: account.name,
        type: account.type,
        initialBalance: centsToInput(account.initialBalance),
        isActive: account.isActive,
      }
    : EMPTY_ACCOUNT;

export const useAccountForm = (
  selected: AccountType | null,
  isOpen: boolean,
  onSubmit: (form: AccountFormData) => Promise<void>,
) => {
  const form = useForm<AccountFormData>({
    resolver: zodResolver(AccountSchema),
    defaultValues: EMPTY_ACCOUNT,
  });

  useEffect(() => {
    if (isOpen) form.reset(toFormData(selected));
  }, [isOpen, selected, form]);

  const submit = form.handleSubmit(async (values) => {
    await onSubmit(values).catch(() => undefined);
  });

  return { form, submit };
};
