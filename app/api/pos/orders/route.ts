
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
        return NextResponse.json({ error: "Session ID required" }, { status: 400 });
    }

    try {
        const orders = await prisma.order.findMany({
            where: { sessionId },
            include: {
                items: true,
                table: { select: { number: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(orders);
    } catch (e) {
        console.error("Error fetching orders", e);
        return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, tableId, items, totalAmount, status, kitchenStatus, payment } = body;

    // Validation
    if (!sessionId || !items || items.length === 0) {
        return NextResponse.json({ error: "Invalid order data" }, { status: 400 });
    }

    // Check if table is available (if tableId is provided)
    // ALLOW order creation even if occupied (adding more items) or Reserved (Occupying it)
    /* 
    if (tableId) {
        const table = await prisma.table.findUnique({ where: { id: tableId } });
        if (table && (table.status === "OCCUPIED" || table.status === "RESERVED")) {
             return NextResponse.json({ error: "Table is currently occupied or reserved." }, { status: 409 });
        }
    }
    */

    // Generate Order Number (Simple logic for now, e.g. timestamp or count)
    // In real app maybe "ORD-" + incrementing ID
    const count = await prisma.order.count();
    const orderNumber = `ORD-${(count + 1).toString().padStart(4, "0")}`;

    const order = await prisma.order.create({
        data: {
            orderNumber,
            sessionId,
            tableId, // Can be null
            status: status || "CONFIRMED", // Default to CONFIRMED (Sent to kitchen)
            kitchenStatus: kitchenStatus || "TO_COOK",
            totalAmount: parseFloat(totalAmount),
            items: {
                create: items.map((item: any) => ({
                    // If productId is strictly UUID in schema, we need to be careful.
                    // The frontend might use temp IDs for optimistic UI. 
                    // Let's assume passed ID is productId if it exists.
                    // Wait, frontend `OrderItem` has `id`. If it came from DB product, it is the ID.
                    productId: item.productId || item.id, // Ensure we map correctly
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price,
                }))
            },
            // If payment provided (for PAID status)
            payments: payment ? {
                create: {
                    amount: payment.amount,
                    methodId: payment.methodId,
                    reference: payment.reference
                }
            } : undefined
        }
    });

    // Mark Table as OCCUPIED if attached
    if (tableId) {
        await prisma.table.update({
            where: { id: tableId },
            data: { status: "OCCUPIED" }
        });
    }

    return NextResponse.json(order, { status: 201 });

  } catch (error) {
    console.error("Order creation failed:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
