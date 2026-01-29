import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { SessionFilterOption } from "@/types/reporting"

export async function GET(req: NextRequest) {
  try {
    // Fetch sessions with terminal info
    const sessions = await prisma.posSession.findMany({
      include: {
        terminal: {
          select: {
            name: true,
          },
        },
        user: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { startAt: "desc" },
    })

    const sessionOptions: SessionFilterOption[] = sessions.map((session) => {
      const dateStr = new Date(session.startAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })

      return {
        id: session.id,
        label: `${session.terminal.name} (${session.user.name} - ${dateStr})`,
        terminalName: session.terminal.name,
      }
    })

    return NextResponse.json(sessionOptions)
  } catch (error) {
    console.error("Error fetching sessions:", error)
    return NextResponse.json(
      { error: "Failed to fetch sessions" },
      { status: 500 }
    )
  }
}
