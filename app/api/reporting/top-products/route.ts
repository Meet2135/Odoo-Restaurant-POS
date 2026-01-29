import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getDateRange } from "@/lib/reporting/date-utils"
import { Period, TopProductData } from "@/types/reporting"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const period = (searchParams.get("period") || "today") as Period
    const sessionId = searchParams.get("sessionId")
    const categoryId = searchParams.get("categoryId")
    const customStart = searchParams.get("startDate")
    const customEnd = searchParams.get("endDate")
    const limit = parseInt(searchParams.get("limit") || "10", 10)

    // Get date range
    const { start, end } = getDateRange(
      period,
      customStart ? new Date(customStart) : undefined,
      customEnd ? new Date(customEnd) : undefined
    )

    // Build where clause
    const orderWhere: any = {
      createdAt: { gte: start, lte: end },
      status: { in: ["CONFIRMED", "PAID"] },
    }

    if (sessionId && sessionId !== "all") {
      orderWhere.sessionId = sessionId
    }

    // Fetch order items with product info
    const orderItems = await prisma.orderItem.findMany({
      where: {
        order: orderWhere,
        productId: { not: null },
        ...(categoryId && categoryId !== "all"
          ? { product: { categoryId: categoryId } }
          : {}),
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    // Aggregate by product
    const productMap = new Map<
      string,
      { id: string; name: string; quantity: number; revenue: number }
    >()

    for (const item of orderItems) {
      if (!item.product) continue

      const existing = productMap.get(item.product.id)
      if (existing) {
        existing.quantity += item.quantity
        existing.revenue += item.price * item.quantity
      } else {
        productMap.set(item.product.id, {
          id: item.product.id,
          name: item.product.name,
          quantity: item.quantity,
          revenue: item.price * item.quantity,
        })
      }
    }

    // Sort by quantity and take top N
    const topProducts: TopProductData[] = Array.from(productMap.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, limit)

    return NextResponse.json(topProducts)
  } catch (error) {
    console.error("Error fetching top products:", error)
    return NextResponse.json(
      { error: "Failed to fetch top products" },
      { status: 500 }
    )
  }
}
