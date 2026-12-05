import "server-only";

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
}

import { EncryptJWT, jwtDecrypt } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "auth_session";
const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

function validateSessionSecret() {
  const SESSION_SECRET = process.env.SESSION_SECRET;

  if (!SESSION_SECRET) {
    throw new Error("SESSION_SECRET not found");
  }

  const key = Buffer.from(SESSION_SECRET, "base64");

  if (key.length !== 32) {
    throw new Error("SESSION_SECRET must be 32 bytes");
  }

  return key;
}

async function decryptSession(cookie?: string) {
  if (!cookie) return null;

  try {
    const { payload } = await jwtDecrypt(cookie, validateSessionSecret());

    if (
      typeof payload.accessToken !== "string" ||
      !payload.accessToken ||
      typeof payload.refreshToken !== "string" ||
      !payload.refreshToken
    ) {
      return null;
    }

    return {
      accessToken: payload.accessToken,
      refreshToken: payload.refreshToken,
      expiresAt: payload.exp,
    };
  } catch {
    return null;
  }
}

async function getSession(request: NextRequest): Promise<AuthSession | null> {
  return decryptSession(request.cookies.get(COOKIE_NAME)?.value);
}

async function setSession(
  response: NextResponse,
  session: AuthSession,
): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + SESSION_MAX_AGE;
  const encrypted = await new EncryptJWT({ ...session })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .encrypt(validateSessionSecret());

  response.cookies.set(COOKIE_NAME, encrypted, {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" &&
      process.env.SESSION_COOKIE_SECURE !== "false",
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(0, expiresAt - now),
  });
}

function clearSession(response: NextResponse): void {
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure:
      process.env.NODE_ENV === "production" &&
      process.env.SESSION_COOKIE_SECURE !== "false",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

async function requireSession() {
  const cookie = (await cookies()).get(COOKIE_NAME)?.value;
  const session = await decryptSession(cookie);
  if (!session) redirect("/login");
  return session;
}

export {
  clearSession,
  COOKIE_NAME,
  decryptSession,
  getSession,
  requireSession,
  setSession,
  validateSessionSecret,
};
