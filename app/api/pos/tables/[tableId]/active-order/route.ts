
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ tableId: string }> }    
) {
  const tableId = (await params).tableId;

  if (!tableId) {
    return NextResponse.json({ error: "Table ID required" }, { status: 400 });
  }

  try {
    // 1. Find the active order for this table
    // Active means NOT PAID and NOT CANCELLED.
    // We want the LATEST one.
    const order = await prisma.order.findFirst({
      where: {
        tableId: tableId,
        status: {
          notIn: ["PAID", "CANCELLED"]
        }
      },
      include: {
        items: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // 2. Fetch Merchant VPA (UPI ID) from Payment Configuration
    // We look for a payment method of type UPI_QR that is enabled.
    const upiMethod = await prisma.paymentMethod.findFirst({
        where: {
            type: "UPI_QR",
            isEnabled: true
        }
    });

    // Fallback VPA or Empty string if not active order
    // But we should return what we found.
    
    return NextResponse.json({
        order: order || null,
        merchantVpa: upiMethod?.upiId || "" 
    });

  } catch (e) {
    console.error("Error fetching active order", e);
    return NextResponse.json({ error: "Failed to fetch active order" }, { status: 500 });
  }
}
