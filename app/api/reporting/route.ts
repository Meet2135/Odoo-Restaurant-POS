import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import {
  getDateRange,
  getPreviousPeriodRange,
  getTimeGrouping,
  formatHour,
  formatDayOfWeek,
  formatWeek,
  formatMonth,
  getWeekOfMonth,
} from "@/lib/reporting/date-utils"
import {
  Period,
  KPIData,
  SalesChartPoint,
  TopOrderData,
  ReportingResponse,
} from "@/types/reporting"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const period = (searchParams.get("period") || "today") as Period
    const sessionId = searchParams.get("sessionId")
    const categoryId = searchParams.get("categoryId")
    const customStart = searchParams.get("startDate")
    const customEnd = searchParams.get("endDate")

    // Get date ranges
    const { start, end } = getDateRange(
      period,
      customStart ? new Date(customStart) : undefined,
      customEnd ? new Date(customEnd) : undefined
    )
    const { start: prevStart, end: prevEnd } = getPreviousPeriodRange(start, end)

    // Build where clause for orders
    const baseWhere: any = {
      createdAt: { gte: start, lte: end },
      status: { in: ["CONFIRMED", "PAID"] },
    }

    if (sessionId && sessionId !== "all") {
      baseWhere.sessionId = sessionId
    }

    if (categoryId && categoryId !== "all") {
      baseWhere.items = {
        some: {
          product: {
            categoryId: categoryId,
          },
        },
      }
    }

    // Previous period where clause
    const prevWhere: any = {
      createdAt: { gte: prevStart, lte: prevEnd },
      status: { in: ["CONFIRMED", "PAID"] },
    }

    if (sessionId && sessionId !== "all") {
      prevWhere.sessionId = sessionId
    }

    if (categoryId && categoryId !== "all") {
      prevWhere.items = {
        some: {
          product: {
            categoryId: categoryId,
          },
        },
      }
    }

    // Fetch KPIs for current period
    const currentAgg = await prisma.order.aggregate({
      where: baseWhere,
      _count: { id: true },
      _sum: { totalAmount: true },
      _avg: { totalAmount: true },
    })

    // Fetch KPIs for previous period (for growth calculation)
    const prevAgg = await prisma.order.aggregate({
      where: prevWhere,
      _count: { id: true },
      _sum: { totalAmount: true },
      _avg: { totalAmount: true },
    })

    // Calculate growth percentages
    const calcGrowth = (current: number, previous: number): number => {
      if (previous === 0) return current > 0 ? 100 : 0
      return Number((((current - previous) / previous) * 100).toFixed(1))
    }

    const kpis: KPIData = {
      totalOrders: currentAgg._count.id || 0,
      revenue: currentAgg._sum.totalAmount || 0,
      avgOrderValue: currentAgg._avg.totalAmount || 0,
      growth: {
        orders: calcGrowth(
          currentAgg._count.id || 0,
          prevAgg._count.id || 0
        ),
        revenue: calcGrowth(
          currentAgg._sum.totalAmount || 0,
          prevAgg._sum.totalAmount || 0
        ),
        avgOrderValue: calcGrowth(
          currentAgg._avg.totalAmount || 0,
          prevAgg._avg.totalAmount || 0
        ),
      },
    }

    // Fetch orders for time-series chart
    const orders = await prisma.order.findMany({
      where: baseWhere,
      select: {
        createdAt: true,
        totalAmount: true,
      },
      orderBy: { createdAt: "asc" },
    })

    // Group orders for sales chart based on period
    const timeGrouping = getTimeGrouping(period)
    const salesChart = groupOrdersForChart(orders, timeGrouping, start, end)

    // Fetch top orders with relations
    const topOrdersRaw = await prisma.order.findMany({
      where: baseWhere,
      include: {
        session: {
          include: {
            terminal: true,
          },
        },
        customer: true,
        user: true,
      },
      orderBy: { totalAmount: "desc" },
      take: 10,
    })

    const topOrders: TopOrderData[] = topOrdersRaw.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      sessionName: order.session.terminal.name,
      date: new Date(order.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      customerName: order.customer?.name || null,
      cashierName: order.user?.name || null,
      total: order.totalAmount,
    }))

    const response: ReportingResponse = {
      kpis,
      salesChart,
      topOrders,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("Error fetching reporting data:", error)
    return NextResponse.json(
      { error: "Failed to fetch reporting data" },
      { status: 500 }
    )
  }
}

function groupOrdersForChart(
  orders: { createdAt: Date; totalAmount: number }[],
  grouping: "hour" | "day" | "week" | "month",
  start: Date,
  end: Date
): SalesChartPoint[] {
  const grouped = new Map<string, number>()

  // Initialize all time slots with 0
  if (grouping === "hour") {
    for (let h = 0; h < 24; h++) {
      grouped.set(formatHour(h), 0)
    }
  } else if (grouping === "day") {
    const current = new Date(start)
    while (current <= end) {
      grouped.set(formatDayOfWeek(current.getDay()), 0)
      current.setDate(current.getDate() + 1)
    }
  } else if (grouping === "week") {
    for (let w = 1; w <= 5; w++) {
      grouped.set(formatWeek(w), 0)
    }
  } else if (grouping === "month") {
    for (let m = 0; m < 12; m++) {
      grouped.set(formatMonth(m), 0)
    }
  }

  // Aggregate order amounts
  for (const order of orders) {
    let key: string

    if (grouping === "hour") {
      key = formatHour(order.createdAt.getHours())
    } else if (grouping === "day") {
      key = formatDayOfWeek(order.createdAt.getDay())
    } else if (grouping === "week") {
      key = formatWeek(getWeekOfMonth(order.createdAt))
    } else {
      key = formatMonth(order.createdAt.getMonth())
    }

    const current = grouped.get(key) || 0
    grouped.set(key, current + order.totalAmount)
  }

  // Convert to array in proper order
  const result: SalesChartPoint[] = []

  if (grouping === "hour") {
    for (let h = 0; h < 24; h++) {
      const key = formatHour(h)
      result.push({ time: key, revenue: grouped.get(key) || 0 })
    }
  } else if (grouping === "day") {
    // For weekly view, order by actual date sequence
    const current = new Date(start)
    const seen = new Set<string>()
    while (current <= end) {
      const key = formatDayOfWeek(current.getDay())
      if (!seen.has(key)) {
        result.push({ time: key, revenue: grouped.get(key) || 0 })
        seen.add(key)
      }
      current.setDate(current.getDate() + 1)
    }
  } else if (grouping === "week") {
    for (let w = 1; w <= 5; w++) {
      const key = formatWeek(w)
      result.push({ time: key, revenue: grouped.get(key) || 0 })
    }
  } else {
    for (let m = 0; m < 12; m++) {
      const key = formatMonth(m)
      result.push({ time: key, revenue: grouped.get(key) || 0 })
    }
  }

  return result
}
