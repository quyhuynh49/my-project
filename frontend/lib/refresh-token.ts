import "server-only";

import { createHash } from "node:crypto";

type TokenPair = {
  accessToken: string;
  refreshToken: string;
};

const pending = new Map<string, Promise<TokenPair>>();

export class RefreshError extends Error {
  constructor(public readonly status: number) {
    super("Refresh token failed");
  }
}

async function refresh(refreshToken: string): Promise<TokenPair> {
  const base = process.env.API_BASE_URL;

  if (!base) throw new Error("API_BASE_URL missing");

  const response = await fetch(`${base}/auth/refresh`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      refresh_token: refreshToken,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new RefreshError(response.status);
  }

  const result = await response.json();
  const { access_token, refresh_token } = result.data ?? {};
  if (
    !result.success ||
    typeof access_token !== "string" ||
    !access_token ||
    typeof refresh_token !== "string" ||
    !refresh_token
  ) {
    throw new RefreshError(502);
  }

  return {
    accessToken: access_token,
    refreshToken: refresh_token,
  };
}

export function refreshOnce(refreshToken: string): Promise<TokenPair> {
  const key = createHash("sha256").update(refreshToken).digest("hex");

  const existing = pending.get(key);

  if (existing) return existing;

  const promise = refresh(refreshToken).finally(() => {
    pending.delete(key);
  });

  pending.set(key, promise);

  return promise;
}
