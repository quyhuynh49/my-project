import "server-only";

import { NextResponse } from "next/server";

export function createSuccessResponse<T>(
  message: string,
  data: T | null = null,
  status = 200,
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
    },
    {
      status,
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}

export function createErrorResponse(message: string, status = 500) {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
    },
    {
      status,
      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}
