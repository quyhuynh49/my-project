"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "../services/auth.service";
import { useRouter } from "nextjs-toploader/app";

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async () => {
      const response = await authService.logout();

      if (!response.data.success) {
        throw new Error(response.data.message || "Logout failed");
      }

      return response.data;
    },

    onSuccess: () => {
      queryClient.clear();
      router.push("/login");
    },

    retry: false,
  });
}
