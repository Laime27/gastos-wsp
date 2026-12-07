import axios from "@/lib/axiosConfig";
import type { LoginResponseType, UserType } from "../types/AuthType";
import type { LoginFormData, RegisterFormData } from "../validations/AuthValidation";

const BASE = "/auth";

export const login = async (form: LoginFormData): Promise<LoginResponseType> => {
  const { data } = await axios.post(`${BASE}/login`, form);
  return data;
};

export const register = async (form: RegisterFormData): Promise<UserType> => {
  const { data } = await axios.post(`${BASE}/register`, form);
  return data;
};

export const getMe = async (): Promise<UserType> => {
  const { data } = await axios.get("/users/me");
  return data;
};
