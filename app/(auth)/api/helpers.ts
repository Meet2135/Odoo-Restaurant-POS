import { NextResponse } from "next/server";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

import { AUTH_COOKIE_MAX_AGE, AUTH_COOKIE_NAME, getAuthSecret } from "@/lib/auth/config";
import { AuthenticatedUser, AuthErrorResponse, AuthSuccessResponse, UserRole } from "@/types/auth";

export const hashPassword = (password: string): string => {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
};

export const verifyPassword = (password: string, stored: string): boolean => {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;

  const derived = scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, "hex");
  if (keyBuffer.length !== derived.length) return false;

  return timingSafeEqual(keyBuffer, derived);
};

export const buildToken = (userId: string, email: string) => {
  const issuedAt = Date.now();
  const payload = `${userId}:${email}:${issuedAt}`;
  const signature = createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
  return Buffer.from(`${payload}:${signature}`).toString("base64url");
};

export const verifyToken = (token: string): { userId: string; email: string } | null => {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const [payload, signature] = decoded.split(/:(?=[^:]+$)/); // Split at last colon
    if (!payload || !signature) return null;

    const expectedSignature = createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
    if (signature !== expectedSignature) return null;

    const [userId, email, issuedAt] = payload.split(":");
    if (!userId || !email || !issuedAt) return null;

    const issuedAtNum = parseInt(issuedAt, 10);
    if (isNaN(issuedAtNum)) return null;
    
    // Check expiry
    if (Date.now() - issuedAtNum > AUTH_COOKIE_MAX_AGE * 1000) return null;

    return { userId, email };
  } catch (e) {
    return null;
  }
};

export const sanitizeUser = (user: {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}): AuthenticatedUser => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  createdAt: user.createdAt.toISOString(),
  updatedAt: user.updatedAt.toISOString(),
});

export const sendAuthResponse = (user: AuthenticatedUser, status = 200) => {
  const token = buildToken(user.id, user.email);
  const response = NextResponse.json<AuthSuccessResponse>({ user, token }, { status });

  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE,
  });

  return response;
};

export const badRequest = (message: string, status = 400) =>
  NextResponse.json<AuthErrorResponse>({ error: message }, { status });
