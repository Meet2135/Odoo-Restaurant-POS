import { NextRequest } from "next/server";

import { prisma } from "@/lib/prisma";
import { badRequest, sanitizeUser, sendAuthResponse, verifyPassword } from "../helpers";
import { LoginRequestBody } from "@/types/auth";

const handleLogin = async (req: NextRequest) => {
  let body: LoginRequestBody;
  try {
    body = await req.json();
  } catch (error) {
    return badRequest("Invalid JSON payload.");
  }

  const { email, password } = body;
  if (!email || !password) return badRequest("Missing email or password.");

  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) return badRequest("Invalid credentials.", 401);

  const isValid = verifyPassword(password, user.password);
  if (!isValid) return badRequest("Invalid credentials.", 401);

  return sendAuthResponse(sanitizeUser(user));
};

export async function POST(req: NextRequest) {
  return handleLogin(req);
}
