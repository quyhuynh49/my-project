import type { ApiResponse } from "@/types/api";

export interface LoginPayload {
  email: string;
  password: string;
}

export type Info = {
  id: number;
  email: string;
  first_name: string | null;
  last_name: string | null;
  image_url: string | null;
  is_active: boolean;
  is_superuser: boolean;
  last_login: string | null;
};

export type InfoResponse = ApiResponse<{ account: Info }>;
export type LogoutResponse = ApiResponse<null>;
