import type { LoginPayload } from "@/features/auth/types/auth.type";
import { setSession } from "@/lib/auth-session";
import { trustedOrigin } from "@/lib/security";
import { createErrorResponse } from "@/utils/api";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  if (!trustedOrigin(request)) {
    return createErrorResponse("Forbidden", 403);
  }

  const base = process.env.API_BASE_URL;

  if (!base) {
    return createErrorResponse("API_BASE_URL missing", 500);
  }

  try {
    const payload: LoginPayload = await request.json();

    const apiResponse = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const responseData = await apiResponse.json();

    if (!apiResponse.ok) {
      return createErrorResponse(
        responseData.message ??
          (typeof responseData.detail === "string"
            ? responseData.detail
            : "Login failed"),
        apiResponse.status,
      );
    }

    if (!responseData.success) {
      return createErrorResponse(responseData.message ?? "Login failed", 400);
    }

    const { access_token, refresh_token } = responseData.data ?? {};

    if (!access_token || !refresh_token) {
      return createErrorResponse("Invalid token pair", 502);
    }

    const response = NextResponse.json(
      {
        ...responseData,
        data: null,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );

    await setSession(response, {
      accessToken: access_token,
      refreshToken: refresh_token,
    });

    return response;
  } catch (error) {
    console.error("💥💥💥[POST /api/auth/login]", error);

    return createErrorResponse("Something went wrong", 500);
  }
}
