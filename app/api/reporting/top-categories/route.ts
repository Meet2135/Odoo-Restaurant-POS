import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getDateRange } from "@/lib/reporting/date-utils"
import { Period, TopCategoryData } from "@/types/reporting"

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

    // Fetch order items with product and category info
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
            category: {
              select: {
                id: true,
                name: true,
                color: true,
              },
            },
          },
        },
      },
    })

    // Aggregate by category
    const categoryMap = new Map<
      string,
      { id: string; name: string; color: string | null; revenue: number }
    >()

    for (const item of orderItems) {
      if (!item.product?.category) continue

      const category = item.product.category
      const existing = categoryMap.get(category.id)
      const itemRevenue = item.price * item.quantity

      if (existing) {
        existing.revenue += itemRevenue
      } else {
        categoryMap.set(category.id, {
          id: category.id,
          name: category.name,
          color: category.color,
          revenue: itemRevenue,
        })
      }
    }

    // Sort by revenue and take top N
    const topCategories: TopCategoryData[] = Array.from(categoryMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, limit)

    return NextResponse.json(topCategories)
  } catch (error) {
    console.error("Error fetching top categories:", error)
    return NextResponse.json(
      { error: "Failed to fetch top categories" },
      { status: 500 }
    )
  }
}
