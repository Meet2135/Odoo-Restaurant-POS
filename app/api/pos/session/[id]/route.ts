
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // Session ID

    const session = await prisma.posSession.findUnique({
      where: { id },
      include: {
        terminal: {
          include: {
            paymentMethods: {
                where: { isEnabled: true }
            },
            floors: {
                include: {
                    tables: true
                }
            }
          }
        },
        user: {
            select: { name: true, email: true }
        }
      }
    });

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error("Error fetching session:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
