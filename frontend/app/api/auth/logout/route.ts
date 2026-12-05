import { NextRequest, NextResponse } from "next/server";

import {
  clearSession,
  getSession,
  setSession,
  type AuthSession,
} from "@/lib/auth-session";

import { RefreshError, refreshOnce } from "@/lib/refresh-token";
import { trustedOrigin } from "@/lib/security";
import { createErrorResponse } from "@/utils/api";

function loggedOut() {
  const response = NextResponse.json(
    {
      success: true,
      message: "Logged out successfully",
      data: null,
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );

  clearSession(response);

  return response;
}

export async function POST(request: NextRequest) {
  if (!trustedOrigin(request)) {
    return createErrorResponse("Forbidden", 403);
  }

  let newSession: AuthSession | null = null;

  try {
    const session = await getSession(request);

    if (!session) {
      return loggedOut();
    }

    const base = process.env.API_BASE_URL;

    if (!base) {
      return createErrorResponse("API_BASE_URL missing", 500);
    }

    const revoke = (accessToken: string) =>
      fetch(`${base}/auth/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({}),
        cache: "no-store",
      });

    let apiResponse = await revoke(session.accessToken);

    // Token Rotation
    if (apiResponse.status === 401) {
      newSession = await refreshOnce(session.refreshToken);

      // Retry logout
      apiResponse = await revoke(newSession.accessToken);
    }

    if (!apiResponse.ok && apiResponse.status !== 401) {
      throw new Error("Logout failed");
    }

    return loggedOut();
  } catch (error) {
    if (
      error instanceof RefreshError &&
      (error.status === 401 || error.status === 403)
    ) {
      return loggedOut();
    }

    console.error("[POST /api/auth/logout]", error);

    const response = createErrorResponse(
      "Unable to log out. Please try again.",
      502,
    );

    // Preserve new tokens if logout fails
    if (newSession) {
      try {
        await setSession(response, newSession);
      } catch {
        return createErrorResponse("Failed to set session", 500);
      }
    }

    return response;
  }
}