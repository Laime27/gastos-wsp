import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { SESSION_EXPIRED_EVENT, tokenStorage } from "@/lib/tokenStorage";
import { getMe } from "../services/AuthService";
import type { LoginResponseType } from "../types/AuthType";

export const useAuthSession = () => {
  const queryClient = useQueryClient();
  const [token, setToken] = useState(tokenStorage.get);

  const userQuery = useQuery({
    queryKey: ["me"],
    queryFn: getMe,
    enabled: token !== null,
    staleTime: 5 * 60 * 1000,
  });

  const startSession = useCallback(
    (response: LoginResponseType) => {
      tokenStorage.set(response.accessToken);
      queryClient.setQueryData(["me"], response.user);
      setToken(response.accessToken);
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    tokenStorage.clear();
    setToken(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    window.addEventListener(SESSION_EXPIRED_EVENT, logout);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout);
  }, [logout]);

  return {
    user: userQuery.data,
    isAuthenticated: token !== null,
    isLoadingUser: token !== null && userQuery.isLoading,
    startSession,
    logout,
  };
};
