import { NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { badRequest, hashPassword, sanitizeUser, sendAuthResponse } from "../helpers";
import { RegisterRequestBody, UserRole } from "@/types/auth";

const handleRegister = async (req: NextRequest) => {
  let body: RegisterRequestBody;
  try {
    body = await req.json();
  } catch (error) {
    return badRequest("Invalid JSON payload.");
  }

  const { email, password, name, role } = body;
  if (!email || !password || !name) return badRequest("Missing email, password, or name.");

  const normalizedRole: UserRole = role ?? "ADMIN";
  if (!["ADMIN", "STAFF"].includes(normalizedRole)) return badRequest("Invalid role supplied.");

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) return badRequest("Email already registered.", 409);

  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      password: hashPassword(password),
      name,
      role: normalizedRole,
    },
  });

  return sendAuthResponse(sanitizeUser(user), 201);
};

export async function POST(req: NextRequest) {
  return handleRegister(req);
}
