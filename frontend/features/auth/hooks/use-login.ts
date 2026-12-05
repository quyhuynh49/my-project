"use client";

import { useMutation } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useRouter } from "nextjs-toploader/app";
import { blurAll } from "@/utils/dom";
import { authService } from "../services/auth.service";
import { LoginPayload } from "../types/auth.type";
import { GlobalLoading } from "@/components/common/global-loading";

export function useLogin() {
  const router = useRouter();

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const response = await GlobalLoading.with(authService.login(payload));

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      return response.data;
    },
    onSuccess: () => {
      router.push("/");
    },
    retry: false,
    gcTime: 0,
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending) return;

    blurAll();

    const formData = new FormData(event.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");

    if (typeof email !== "string" || typeof password !== "string") {
      alert("Email and password are required");
      return;
    }

    mutate({ email, password });
  }

  return {
    handleSubmit,
    isPending,
    error,
  };
}
