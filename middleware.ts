import { NextRequest, NextResponse } from "next/server";

import { AUTH_COOKIE_MAX_AGE, AUTH_COOKIE_NAME, getAuthSecret } from "@/lib/auth/config";

const AUTH_ROUTES = new Set(["/login", "/signup"]);
const PROTECTED_PREFIXES = ["/dashboard"];

const base64UrlToUint8Array = (value: string) => {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
};

const arrayBufferToBase64Url = (buffer: ArrayBuffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let index = 0; index < bytes.byteLength; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const verifyToken = async (token: string) => {
  try {
    const decoded = new TextDecoder().decode(base64UrlToUint8Array(token));
    const segments = decoded.split(":");
    if (segments.length !== 4) return null;

    const [userId, email, issuedAtRaw, signature] = segments;
    if (!userId || !email || !issuedAtRaw || !signature) return null;

    const payload = [userId, email, issuedAtRaw].join(":");
    const secretKey = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(getAuthSecret()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const digest = await crypto.subtle.sign("HMAC", secretKey, new TextEncoder().encode(payload));
    const expectedSignature = arrayBufferToBase64Url(digest);
    if (expectedSignature !== signature) return null;

    const issuedAt = Number(issuedAtRaw);
    const now = Date.now();
    if (Number.isNaN(issuedAt) || now - issuedAt > AUTH_COOKIE_MAX_AGE * 1000) return null;

    return { userId, email };
  } catch (error) {
    console.error("Auth token verification failed", error);
    return null;
  }
};

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/_next") || pathname.startsWith("/api") || pathname === "/favicon.ico") {
    return NextResponse.next();
  }

  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = token ? await verifyToken(token) : null;
  const isAuthenticated = Boolean(session);

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  const isAuthPage = AUTH_ROUTES.has(pathname);

  if (isProtected && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (isAuthPage && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup"],
};
