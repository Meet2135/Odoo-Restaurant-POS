import { Period } from "@/types/reporting"

export interface DateRange {
  start: Date
  end: Date
}

export type TimeGrouping = "hour" | "day" | "week" | "month"

/**
 * Get the date range for a given period
 */
export function getDateRange(
  period: Period,
  customStart?: Date,
  customEnd?: Date
): DateRange {
  const now = new Date()
  const end = new Date(now)
  end.setHours(23, 59, 59, 999)

  let start: Date

  switch (period) {
    case "today":
      start = new Date(now)
      start.setHours(0, 0, 0, 0)
      break

    case "weekly":
      start = new Date(now)
      start.setDate(now.getDate() - 6)
      start.setHours(0, 0, 0, 0)
      break

    case "monthly":
      start = new Date(now)
      start.setDate(now.getDate() - 29)
      start.setHours(0, 0, 0, 0)
      break

    case "yearly":
      start = new Date(now)
      start.setFullYear(now.getFullYear() - 1)
      start.setDate(now.getDate() + 1)
      start.setHours(0, 0, 0, 0)
      break

    case "custom":
      if (customStart && customEnd) {
        start = new Date(customStart)
        start.setHours(0, 0, 0, 0)
        const customEndDate = new Date(customEnd)
        customEndDate.setHours(23, 59, 59, 999)
        return { start, end: customEndDate }
      }
      // Default to today if custom dates not provided
      start = new Date(now)
      start.setHours(0, 0, 0, 0)
      break

    default:
      start = new Date(now)
      start.setHours(0, 0, 0, 0)
  }

  return { start, end }
}

/**
 * Get the previous period range for comparison/growth calculations
 */
export function getPreviousPeriodRange(
  currentStart: Date,
  currentEnd: Date
): DateRange {
  const duration = currentEnd.getTime() - currentStart.getTime()

  const previousEnd = new Date(currentStart.getTime() - 1)
  previousEnd.setHours(23, 59, 59, 999)

  const previousStart = new Date(previousEnd.getTime() - duration)
  previousStart.setHours(0, 0, 0, 0)

  return { start: previousStart, end: previousEnd }
}

/**
 * Get the appropriate time grouping strategy for a period
 */
export function getTimeGrouping(period: Period): TimeGrouping {
  switch (period) {
    case "today":
      return "hour"
    case "weekly":
      return "day"
    case "monthly":
      return "week"
    case "yearly":
      return "month"
    case "custom":
      return "day"
    default:
      return "day"
  }
}

/**
 * Format hour for display (e.g., "9AM", "10PM")
 */
export function formatHour(hour: number): string {
  if (hour === 0) return "12AM"
  if (hour === 12) return "12PM"
  if (hour < 12) return `${hour}AM`
  return `${hour - 12}PM`
}

/**
 * Format day of week for display (e.g., "Mon", "Tue")
 */
export function formatDayOfWeek(dayIndex: number): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  return days[dayIndex]
}

/**
 * Format week number for display (e.g., "Week 1")
 */
export function formatWeek(weekNum: number): string {
  return `Week ${weekNum}`
}

/**
 * Format month for display (e.g., "Jan", "Feb")
 */
export function formatMonth(monthIndex: number): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  return months[monthIndex]
}

/**
 * Get the week number of the month (1-5)
 */
export function getWeekOfMonth(date: Date): number {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
  const dayOfMonth = date.getDate()
  const firstDayOfWeek = firstDay.getDay()
  return Math.ceil((dayOfMonth + firstDayOfWeek) / 7)
}
