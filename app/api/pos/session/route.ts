import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, getAuthSecret, AUTH_COOKIE_MAX_AGE } from "@/lib/auth/config";

// Helper to verify token (duplicated from middleware to ensure server-side compatibility without touching middleware yet)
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

type AuthenticatedUser = { userId: string; email: string };

const verifyToken = async (token: string): Promise<AuthenticatedUser | null> => {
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

const parseJsonBody = async <T>(req: NextRequest): Promise<Partial<T>> => {
  try {
    const text = await req.text();
    return text ? (JSON.parse(text) as Partial<T>) : {};
  } catch (error) {
    console.warn("Unable to parse request body", error);
    return {};
  }
};

const getUserFromRequest = async (req: NextRequest): Promise<AuthenticatedUser | null> => {
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  return token ? await verifyToken(token) : null;
};

const closeSessionForUser = async (userId: string, sessionId?: string) => {
  const openSession = await prisma.posSession.findFirst({
    where: {
      userId,
      status: "OPEN",
      ...(sessionId ? { id: sessionId } : {}),
    },
    include: {
      terminal: {
        select: { name: true },
      },
    },
  });

  if (!openSession) return null;

  const closedSession = await prisma.posSession.update({
    where: { id: openSession.id },
    data: {
      status: "CLOSED",
      endAt: new Date(),
      closingBalance: openSession.closingBalance ?? 0,
    },
  });

  return { closedSession, terminalName: openSession.terminal?.name };
};

export async function POST(req: NextRequest) {
  try {
    // 1. Auth Check
    const user = await getUserFromRequest(req);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Parse Body
    const body = await parseJsonBody<{ terminalId?: string }>(req);
    const { terminalId } = body;

    if (!terminalId) {
      return NextResponse.json({ error: "Terminal ID is required" }, { status: 400 });
    }

    // 3. Check for existing open session for this user
    const existingSession = await prisma.posSession.findFirst({
      where: {
        userId: user.userId,
        status: "OPEN",
      },
    });

    if (existingSession) {
      // 4. Resume or Block
      if (existingSession.terminalId === terminalId) {
        return NextResponse.json({
          status: "resumed",
          sessionId: existingSession.id,
          message: "Resuming existing session",
        });
      } else {
        // Find terminal name for better error message
        const otherTerminal = await prisma.posTerminal.findUnique({
          where: { id: existingSession.terminalId },
          select: { name: true },
        });

        return NextResponse.json(
          {
            error: `You already have an open session in "${otherTerminal?.name ?? "another terminal"}". Please close it first.`,
            conflictSessionId: existingSession.id,
            conflictTerminalName: otherTerminal?.name ?? null,
          },
          { status: 409 } // Conflict
        );
      }
    }

    // 5. Create new session
    // Check if terminal exists first
    const terminal = await prisma.posTerminal.findUnique({
      where: { id: terminalId },
    });

    if (!terminal) {
      return NextResponse.json({ error: "Terminal not found" }, { status: 404 });
    }

    const newSession = await prisma.posSession.create({
      data: {
        userId: user.userId,
        terminalId: terminalId,
        status: "OPEN",
        startAt: new Date(),
        openingBalance: 0, // Default opening balance, usually asked in UI but setting 0 for now as per requirement simplicity
      },
    });

    return NextResponse.json({
      status: "created",
      sessionId: newSession.id,
      message: "New session started",
    });

  } catch (error) {
    console.error("Error opening session:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await parseJsonBody<{ sessionId?: string }>(req);
    const { sessionId } = body;

    const closed = await closeSessionForUser(user.userId, sessionId);

    if (!closed) {
      return NextResponse.json({ status: "noop", message: "No open session to close" });
    }

    return NextResponse.json({
      status: "closed",
      sessionId: closed.closedSession.id,
      message: closed.terminalName
        ? `Session closed for terminal "${closed.terminalName}"`
        : "Session closed",
    });
  } catch (error) {
    console.error("Error closing session:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
