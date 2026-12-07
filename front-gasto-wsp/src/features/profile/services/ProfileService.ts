import type { UserType } from "@/features/auth/types/AuthType";
import axios from "@/lib/axiosConfig";
import type { ProfileFormData } from "../validations/ProfileValidation";

const BASE = "/users/me";

type ProfilePayload = Omit<ProfileFormData, "password"> & { password?: string };

export const toProfilePayload = ({ password, ...form }: ProfileFormData): ProfilePayload =>
  password ? { ...form, password } : form;

export const updateProfile = async (form: ProfileFormData): Promise<UserType> => {
  const { data } = await axios.patch(BASE, toProfilePayload(form));
  return data;
};

export const deleteProfile = async () => {
  await axios.delete(BASE);
};
