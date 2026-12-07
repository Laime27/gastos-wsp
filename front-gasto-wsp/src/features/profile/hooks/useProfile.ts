import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useConfirmTarget } from "@/hooks/useConfirmTarget";
import { ProfileSchema, type ProfileFormData } from "../validations/ProfileValidation";
import { useDeleteProfile, useUpdateProfile } from "./useProfileMutations";

const EMPTY_PROFILE: ProfileFormData = { name: "", phone: "", email: "", password: "" };

export const useProfile = () => {
  const auth = useAuth();
  const user = auth.user;
  const update = useUpdateProfile();
  const remove = useDeleteProfile(auth.logout);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: EMPTY_PROFILE,
  });

  useEffect(() => {
    if (user) form.reset({ name: user.name, phone: user.phone, email: user.email ?? "", password: "" });
  }, [user, form]);

  const submit = form.handleSubmit(async (values) => {
    await update.mutateAsync(values).catch(() => undefined);
  });

  const removal = useConfirmTarget<true>(() => remove.mutateAsync());

  return { user, isLoading: auth.isLoadingUser, form, submit, removal };
};
