import axios from "@/lib/axiosConfig";
import type { BotStatusType } from "../types/BotType";

const BASE = "/bot";

export const getBotStatus = async (): Promise<BotStatusType> => {
  const { data } = await axios.get(`${BASE}/status`);
  return data;
};

export const logoutBot = async (): Promise<BotStatusType> => {
  const { data } = await axios.post(`${BASE}/logout`);
  return data;
};
