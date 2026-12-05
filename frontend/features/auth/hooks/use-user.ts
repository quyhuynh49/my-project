"use client";

import { useQuery } from "@tanstack/react-query";
import { AUTH_KEYS } from "../constants/auth.keys";
import { authService } from "../services/auth.service";
import { Info } from "../types/auth.type";

export function useUser() {
  return useQuery<Info>({
    queryKey: AUTH_KEYS.user,
    queryFn: async () => {
      const response = await authService.info();

      if (
        !response.data.success ||
        !response.data.data ||
        !response.data.data.account
      ) {
        throw new Error(response.data.message);
      }

      return response.data.data.account;
    },
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
  });
}
