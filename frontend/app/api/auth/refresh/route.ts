import { NextRequest, NextResponse } from "next/server";

import { clearSession, getSession, setSession } from "@/lib/auth-session";

import { RefreshError, refreshOnce } from "@/lib/refresh-token";
import { trustedOrigin } from "@/lib/security";
import { createErrorResponse } from "@/utils/api";

export async function POST(request: NextRequest) {
  if (!trustedOrigin(request)) {
    return createErrorResponse("Forbidden", 403);
  }

  if (!process.env.API_BASE_URL) {
    return createErrorResponse("API_BASE_URL missing", 500);
  }

  try {
    const session = await getSession(request);

    if (!session?.refreshToken) {
      const response = createErrorResponse("Unauthorized", 401);
      clearSession(response);
      return response;
    }

    const tokens = await refreshOnce(session.refreshToken);

    const response = NextResponse.json(
      {
        success: true,
        message: "Token refreshed successfully",
        data: null,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );

    await setSession(response, tokens);

    return response;
  } catch (error) {
    if (error instanceof RefreshError) {
      if (error.status === 401 || error.status === 403) {
        const response = createErrorResponse("Session expired", 401);

        clearSession(response);

        return response;
      }

      return createErrorResponse(error.message, error.status);
    }

    console.error("[POST /api/auth/refresh]", error);

    return createErrorResponse("Something went wrong", 500);
  }
}
