import { api } from "@/lib/api";
import type {
  InfoResponse,
  LoginPayload,
  LogoutResponse,
} from "../types/auth.type";
import { AxiosRequestConfig } from "axios";

export const authService = {
  login(payload: LoginPayload) {
    return api.post("/auth/login", payload);
  },
  info: (config?: AxiosRequestConfig) =>
    api.get<InfoResponse>("/auth/info", config),
  logout: () => api.post<LogoutResponse>("/auth/logout"),
};
