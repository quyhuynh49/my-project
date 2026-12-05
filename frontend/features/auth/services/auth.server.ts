import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authService } from "./auth.service";
import { Info } from "../types/auth.type";

export async function getCurrentUser(): Promise<Info> {
  const base = process.env.API_BASE_URL;

  if (!base) {
    throw new Error("API_BASE_URL missing");
  }

  const requestHeaders = await headers();

  const response = await authService.info({
    headers: {
      Cookie: requestHeaders.get("cookie") ?? "",
    },
    validateStatus: () => true,
  });

  if (response.status === 401) {
    // bắt trường hợp BFF trả session cookie không hợp lệ, refresh token hết hạn
    redirect("/login");
  }
  if (
    response.status >= 400 ||
    !response.data.success ||
    !response.data.data ||
    !response.data.data.account
  ) {
    throw new Error(response.data.message || "Failed to get user info");
  }

  return response.data.data.account;
}
