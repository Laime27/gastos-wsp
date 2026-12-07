import axios from "axios";

interface ApiErrorBody {
  message?: string | string[];
}

const stripFieldPath = (message: string) => message.replace(/^[\w.]+: /, "");

export const getErrorMessage = (error: unknown, fallback: string) => {
  if (!axios.isAxiosError<ApiErrorBody>(error)) return fallback;
  if (!error.response) return "No se pudo conectar con el servidor";
  const message = error.response.data?.message;
  if (Array.isArray(message)) return message.map(stripFieldPath).join(". ") || fallback;
  return message || fallback;
};
