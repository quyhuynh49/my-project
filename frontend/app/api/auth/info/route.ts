import { NextRequest, NextResponse } from "next/server";
import {
  getSession,
  setSession,
  clearSession,
  type AuthSession,
} from "@/lib/auth-session";
import { refreshOnce, RefreshError } from "@/lib/refresh-token";
import { createErrorResponse } from "@/utils/api";

export async function GET(request: NextRequest) {
  const base = process.env.API_BASE_URL;

  if (!base) {
    return createErrorResponse("API_BASE_URL missing", 500);
  }

  let newSession: AuthSession | null = null;
  let response: NextResponse;

  try {
    const session = await getSession(request);

    if (!session) {
      return createErrorResponse("Unauthorized", 401);
    }

    const fetchInfo = (accessToken: string) =>
      fetch(`${base}/auth/info`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      });

    let apiResponse = await fetchInfo(session.accessToken);

    // Token Rotation
    if (apiResponse.status === 401) {
      newSession = await refreshOnce(session.refreshToken);

      // Retry original request
      apiResponse = await fetchInfo(newSession.accessToken);
    }

    const responseData = await apiResponse.json();

    response = NextResponse.json(responseData, {
      status: apiResponse.status,
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof RefreshError) {
      response = createErrorResponse(error.message, error.status);

      if (error.status === 401) {
        clearSession(response);
      }

      return response;
    }

    console.error("[GET /api/auth/info]", error);

    response = createErrorResponse("Something went wrong", 500);
  }

  // Persist new tokens after successful rotation
  if (newSession) {
    try {
      await setSession(response, newSession);
    } catch (error) {
      console.error("[SET SESSION]", error);
      return createErrorResponse("Failed to set session", 500);
    }
  }

  return response;
}
