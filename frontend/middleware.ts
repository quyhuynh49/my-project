import { NextRequest, NextResponse } from "next/server";
import { decodeJwt } from "jose";
import { clearSession, getSession } from "./lib/auth-session";

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/login") {
    return NextResponse.next();
  }

  try {
    const session = await getSession(request);

    if (!session?.accessToken) {
      return NextResponse.next();
    }

    const { exp } = decodeJwt(session.accessToken);

    if (exp && exp * 1000 > Date.now() + 2000) {
      return NextResponse.next();
    }

    const origin = process.env.APP_ORIGIN!;
    const internalOrigin = process.env.INTERNAL_APP_ORIGIN || origin;

    const refresh = await fetch(`${internalOrigin}/api/auth/refresh`, {
      method: "POST",
      headers: {
        Cookie: request.headers.get("cookie") ?? "",
        Origin: origin,
      },
      cache: "no-store",
      redirect: "error",
    });

    if (refresh.status === 401) {
      const response = NextResponse.redirect(new URL("/login", origin || request.url));

      clearSession(response);
      return response;
    }

    if (!refresh.ok) {
      throw new Error("Refresh token failed");
    }

    const cookies = refresh.headers.getSetCookie();

    // Update cookies for Server Components
    for (const cookie of cookies) {
      const pair = cookie.split(";")[0];
      const index = pair.indexOf("=");

      if (index !== -1) {
        request.cookies.set(pair.slice(0, index), pair.slice(index + 1));
      }
    }

    const response = NextResponse.next({
      request: {
        headers: new Headers(request.headers),
      },
    });

    // Update cookies for Browser
    for (const cookie of cookies) {
      response.headers.append("Set-Cookie", cookie);
    }

    response.headers.set("Cache-Control", "private, no-store");

    return response;
  } catch {
    return new NextResponse("Auth service unavailable", {
      status: 503,
    });
  }
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.[^/]+$).*)",
  ],
  runtime: "nodejs",
};
