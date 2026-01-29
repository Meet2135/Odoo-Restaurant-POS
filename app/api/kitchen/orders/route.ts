
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    // Fetch active orders for kitchen
    const orders = await prisma.order.findMany({
      where: {
        AND: [
            {
                 // Filter orders that are CONFIRMED.
                 // We explicitly EXCLUDE 'PAID' status to ensure they are removed from kitchen view once paid.
                 // If the user wants to see paid orders, this logic would need to change.
                 // Status flow: DRAFT -> CONFIRMED -> (Kitchen Work) -> PAID
                 status: 'CONFIRMED'
            },
            {
                kitchenStatus: { not: 'COMPLETED' }
            }
        ]
      },
      include: {
        items: {
            include: {
                product: {
                    include: {
                        category: true
                    }
                }
            }
        },
        table: true,
      },
      orderBy: { createdAt: 'asc' } // Oldest first
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Error fetching kitchen orders:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
    try {
        const body = await req.json();
        const { orderId, status } = body; // kitchenStatus
        
        if (!orderId || !status) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

        let updateData: any = { kitchenStatus: status };
        
        // If canceling, update the main order status and free the table
        if (status === "CANCELLED") {
             const order = await prisma.order.findUnique({ where: { id: orderId } });
             if (order) {
                 updateData = { 
                     status: "CANCELLED",
                     kitchenStatus: "COMPLETED" // Effectively removed from kitchen view
                 };
                 
                 // Free the table
                 if (order.tableId) {
                     await prisma.table.update({
                         where: { id: order.tableId },
                         data: { status: "AVAILABLE" }
                     });
                 }
             }
        }

        const updated = await prisma.order.update({
            where: { id: orderId },
            data: updateData
        });
        
        return NextResponse.json(updated);
    } catch (error) {
        console.error("Error updating kitchen order:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
