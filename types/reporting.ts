export type Period = "today" | "weekly" | "monthly" | "yearly" | "custom"

export interface KPIData {
  totalOrders: number
  revenue: number
  avgOrderValue: number
  growth: {
    orders: number
    revenue: number
    avgOrderValue: number
  }
}

export interface SalesChartPoint {
  time: string
  revenue: number
}

export interface TopOrderData {
  id: string
  orderNumber: string
  sessionName: string
  date: string
  customerName: string | null
  cashierName: string | null
  total: number
}

export interface TopProductData {
  id: string
  name: string
  quantity: number
  revenue: number
}

export interface TopCategoryData {
  id: string
  name: string
  color: string | null
  revenue: number
}

export interface CategoryDistributionData {
  name: string
  value: number
  color: string
}

export interface SessionFilterOption {
  id: string
  label: string
  terminalName: string
}

export interface CategoryFilterOption {
  id: string
  name: string
}

export interface ReportingResponse {
  kpis: KPIData
  salesChart: SalesChartPoint[]
  topOrders: TopOrderData[]
}
