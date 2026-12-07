import axios from "axios";

interface ApiErrorBody {
  message?: string | string[];
  errorCode?: string;
}

export const apiErrorCode = (error: unknown) =>
  axios.isAxiosError<ApiErrorBody>(error) ? error.response?.data?.errorCode : undefined;

export const apiErrorMessage = (error: unknown) => {
  if (!axios.isAxiosError<ApiErrorBody>(error) || !error.response) return undefined;
  const message = error.response.data?.message;
  if (Array.isArray(message)) return message.map((item) => item.replace(/^[\w.]+: /, "")).join(". ");
  return message;
};

export const isConnectionError = (error: unknown) => axios.isAxiosError(error) && !error.response;
