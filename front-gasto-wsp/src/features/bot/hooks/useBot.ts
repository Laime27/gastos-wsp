import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useConfirmTarget } from "@/hooks/useConfirmTarget";
import { getErrorMessage } from "@/lib/errors";
import { getBotStatus, logoutBot } from "../services/BotService";
import type { BotStatusType } from "../types/BotType";

const QR_REFRESH_MS = 3_000;
const CONNECTED_REFRESH_MS = 15_000;

export const BOT_STATUS_KEY = ["bot", "status"] as const;

const refreshInterval = (status?: BotStatusType["status"]) =>
  status === "connected" ? CONNECTED_REFRESH_MS : QR_REFRESH_MS;

export const useBot = () => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: BOT_STATUS_KEY,
    queryFn: getBotStatus,
    refetchInterval: (current) => (current.state.error ? false : refreshInterval(current.state.data?.status)),
    refetchIntervalInBackground: false,
  });

  const logout = useMutation({
    mutationFn: logoutBot,
    onSuccess: (state) => {
      toast.success("Bot desconectado. Escanea el nuevo QR para conectarlo otra vez.");
      queryClient.setQueryData(BOT_STATUS_KEY, state);
      queryClient.invalidateQueries({ queryKey: BOT_STATUS_KEY });
    },
    onError: (error) => toast.error(getErrorMessage(error, "No se pudo desconectar el bot")),
  });

  const disconnect = useConfirmTarget<true>(() => logout.mutateAsync());

  const status = {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    errorMessage: getErrorMessage(query.error, "No se pudo consultar el estado del bot"),
    refetch: query.refetch,
  };

  return { status, disconnect };
};
