
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const posId = searchParams.get("posId");
    const sessionId = searchParams.get("session");

    const where: any = {};
    if (posId && posId !== "all") {
        where.session = { terminalId: posId };
    }
    if (sessionId && sessionId !== "all") {
        where.sessionId = sessionId;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        session: {
            include: {
                terminal: true
            }
        },
        items: true, 
      },
      orderBy: { createdAt: 'desc' }
    });

    // Transform for UI
    const formattedOrders = orders.map(o => ({
        id: o.id,
        orderNo: o.orderNumber,
        session: o.session.terminal.name, // Or session ID if preferred
        date: new Date(o.createdAt).toLocaleDateString("en-GB", { day: 'numeric', month: 'short', year: 'numeric' }),
        total: `$${o.totalAmount.toFixed(2)}`,
        customer: "Walk-in", // TODO: Implement customer logic
        status: o.status === "DRAFT" ? "Draft" : "Paid" // Simplified mapping
    }));

    return NextResponse.json(formattedOrders);
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
