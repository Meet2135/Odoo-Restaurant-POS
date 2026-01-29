import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getDateRange } from "@/lib/reporting/date-utils"
import { Period, CategoryDistributionData } from "@/types/reporting"

// Default colors for categories without a color
const DEFAULT_COLORS = [
  "#FDBA74", // Orange-300
  "#FB923C", // Orange-400
  "#2563EB", // Blue-600
  "#16A34A", // Green-600
  "#93C5FD", // Blue-300
  "#F87171", // Red-400
  "#A78BFA", // Violet-400
  "#FBBF24", // Amber-400
  "#34D399", // Emerald-400
  "#F472B6", // Pink-400
]

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const period = (searchParams.get("period") || "today") as Period
    const sessionId = searchParams.get("sessionId")
    const categoryId = searchParams.get("categoryId")
    const customStart = searchParams.get("startDate")
    const customEnd = searchParams.get("endDate")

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
      { name: string; color: string | null; revenue: number }
    >()
    let totalRevenue = 0

    for (const item of orderItems) {
      if (!item.product?.category) continue

      const category = item.product.category
      const itemRevenue = item.price * item.quantity
      totalRevenue += itemRevenue

      const existing = categoryMap.get(category.id)
      if (existing) {
        existing.revenue += itemRevenue
      } else {
        categoryMap.set(category.id, {
          name: category.name,
          color: category.color,
          revenue: itemRevenue,
        })
      }
    }

    // Calculate percentages and assign colors
    const distribution: CategoryDistributionData[] = Array.from(
      categoryMap.entries()
    )
      .map(([id, data], index) => ({
        name: data.name,
        value:
          totalRevenue > 0
            ? Math.round((data.revenue / totalRevenue) * 100)
            : 0,
        color: data.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value)

    return NextResponse.json(distribution)
  } catch (error) {
    console.error("Error fetching category distribution:", error)
    return NextResponse.json(
      { error: "Failed to fetch category distribution" },
      { status: 500 }
    )
  }
}
