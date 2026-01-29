"use client"

import { Navbar } from "@/components/dashboard/Navbar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { X, SlidersHorizontal, Loader2 } from "lucide-react"
import { useState, useEffect, useCallback } from "react"
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Period,
    KPIData,
    SalesChartPoint,
    TopOrderData,
    TopProductData,
    TopCategoryData,
    CategoryDistributionData,
    SessionFilterOption,
    CategoryFilterOption,
    ReportingResponse,
} from "@/types/reporting"

type DisplayPeriod = "Today" | "Weekly" | "Monthly" | "365 Days" | "Custom"

const periodMap: Record<DisplayPeriod, Period> = {
    "Today": "today",
    "Weekly": "weekly",
    "Monthly": "monthly",
    "365 Days": "yearly",
    "Custom": "custom",
}

const displayPeriods: DisplayPeriod[] = ["Today", "Weekly", "Monthly", "365 Days"]

function LoadingSkeleton({ className }: { className?: string }) {
    return (
        <div className={cn("animate-pulse bg-gray-200 rounded", className)} />
    )
}

function KPICardSkeleton() {
    return (
        <Card className="border-none shadow-none bg-transparent">
            <CardContent className="p-0 space-y-2">
                <LoadingSkeleton className="h-4 w-20" />
                <LoadingSkeleton className="h-12 w-32" />
                <LoadingSkeleton className="h-4 w-40" />
            </CardContent>
        </Card>
    )
}

function TableRowSkeleton({ columns }: { columns: number }) {
    return (
        <tr>
            {Array.from({ length: columns }).map((_, i) => (
                <td key={i} className="px-4 py-3">
                    <LoadingSkeleton className="h-4 w-full" />
                </td>
            ))}
        </tr>
    )
}

export default function ReportingPage() {
    const [period, setPeriod] = useState<DisplayPeriod>("Today")
    const [sessionId, setSessionId] = useState("all")
    const [categoryId, setCategoryId] = useState("all")

    // Data states
    const [kpis, setKpis] = useState<KPIData | null>(null)
    const [salesData, setSalesData] = useState<SalesChartPoint[]>([])
    const [topOrders, setTopOrders] = useState<TopOrderData[]>([])
    const [topProducts, setTopProducts] = useState<TopProductData[]>([])
    const [topCategories, setTopCategories] = useState<TopCategoryData[]>([])
    const [categoryDistribution, setCategoryDistribution] = useState<CategoryDistributionData[]>([])

    // Filter options
    const [sessions, setSessions] = useState<SessionFilterOption[]>([])
    const [categories, setCategories] = useState<CategoryFilterOption[]>([])

    // Loading and error states
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Fetch filter options on mount
    useEffect(() => {
        const fetchFilterOptions = async () => {
            try {
                const [sessionsRes, categoriesRes] = await Promise.all([
                    fetch("/api/reporting/sessions"),
                    fetch("/api/dashboard/categories"),
                ])

                if (sessionsRes.ok) {
                    const sessionsData = await sessionsRes.json()
                    setSessions(sessionsData)
                }

                if (categoriesRes.ok) {
                    const categoriesData = await categoriesRes.json()
                    setCategories(categoriesData)
                }
            } catch (err) {
                console.error("Failed to fetch filter options:", err)
            }
        }

        fetchFilterOptions()
    }, [])

    // Fetch reporting data
    const fetchData = useCallback(async () => {
        setLoading(true)
        setError(null)

        try {
            const params = new URLSearchParams()
            params.set("period", periodMap[period])
            if (sessionId !== "all") params.set("sessionId", sessionId)
            if (categoryId !== "all") params.set("categoryId", categoryId)

            const [mainRes, productsRes, categoriesRes, distributionRes] = await Promise.all([
                fetch(`/api/reporting?${params}`),
                fetch(`/api/reporting/top-products?${params}`),
                fetch(`/api/reporting/top-categories?${params}`),
                fetch(`/api/reporting/category-distribution?${params}`),
            ])

            if (!mainRes.ok) throw new Error("Failed to fetch reporting data")

            const mainData: ReportingResponse = await mainRes.json()
            setKpis(mainData.kpis)
            setSalesData(mainData.salesChart)
            setTopOrders(mainData.topOrders)

            if (productsRes.ok) {
                const productsData = await productsRes.json()
                setTopProducts(productsData)
            }

            if (categoriesRes.ok) {
                const categoriesData = await categoriesRes.json()
                setTopCategories(categoriesData)
            }

            if (distributionRes.ok) {
                const distributionData = await distributionRes.json()
                setCategoryDistribution(distributionData)
            }
        } catch (err) {
            console.error("Error fetching reporting data:", err)
            setError(err instanceof Error ? err.message : "An error occurred")
        } finally {
            setLoading(false)
        }
    }, [period, sessionId, categoryId])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const handleClearFilters = () => {
        setSessionId("all")
        setCategoryId("all")
        setPeriod("Today")
    }

    const formatGrowth = (value: number): string => {
        const sign = value >= 0 ? "" : ""
        return `${sign}${value}%`
    }

    const formatCurrency = (value: number): string => {
        return `$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans">
            <Navbar />

            <main className="flex-1 p-8 container mx-auto max-w-7xl space-y-10">

                {/* --- Header & Filters --- */}
                <div className="flex flex-col space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Reporting Dashboard</h1>
                            <p className="text-muted-foreground text-sm">Overview of your restaurant's performance and key metrics.</p>
                        </div>
                        {/* Period Filter - Primary Action */}
                        <div className="flex items-center gap-2">
                            <Select value={period} onValueChange={(val) => setPeriod(val as DisplayPeriod)}>
                                <SelectTrigger className="w-[180px] bg-white border-gray-200 shadow-sm transition-all hover:bg-gray-50">
                                    <SelectValue placeholder="Select period" />
                                </SelectTrigger>
                                <SelectContent>
                                    {displayPeriods.map((p) => (
                                        <SelectItem key={p} value={p}>
                                            {p}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <Separator className="bg-gray-100" />

                    {/* Secondary Filters Toolbar */}
                    <div className="flex flex-wrap items-center gap-3 p-3 bg-gray-50/50 rounded-xl border border-gray-100/50">
                        <div className="text-sm font-medium text-muted-foreground mr-2 flex items-center gap-2">
                            <SlidersHorizontal className="w-4 h-4" />
                            Filters:
                        </div>

                        <Select value={sessionId} onValueChange={setSessionId}>
                            <SelectTrigger className="w-[200px] h-9 text-sm bg-white border-transparent hover:border-gray-200 shadow-xs">
                                <SelectValue placeholder="Session" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Sessions</SelectItem>
                                {sessions.map((session) => (
                                    <SelectItem key={session.id} value={session.id}>
                                        {session.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={categoryId} onValueChange={setCategoryId}>
                            <SelectTrigger className="w-[160px] h-9 text-sm bg-white border-transparent hover:border-gray-200 shadow-xs">
                                <SelectValue placeholder="Product Category" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Categories</SelectItem>
                                {categories.map((category) => (
                                    <SelectItem key={category.id} value={category.id}>
                                        {category.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="ml-auto">
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-9 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                onClick={handleClearFilters}
                            >
                                <X className="w-4 h-4 mr-1" />
                                Clear
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                        <p className="font-medium">Error loading data</p>
                        <p className="text-sm">{error}</p>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={fetchData}
                        >
                            Retry
                        </Button>
                    </div>
                )}

                {/* --- KPI Cards --- */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {loading ? (
                        <>
                            <KPICardSkeleton />
                            <KPICardSkeleton />
                            <KPICardSkeleton />
                        </>
                    ) : kpis ? (
                        <>
                            {/* Total Order */}
                            <Card className="border-none shadow-none bg-transparent">
                                <CardContent className="p-0 space-y-2">
                                    <div className="text-sm font-medium text-gray-500">Total order</div>
                                    <div className="text-5xl font-bold text-gray-900 tracking-tight">{kpis.totalOrders}</div>
                                    <div className="flex items-center gap-1 text-sm font-medium">
                                        <span className={cn(kpis.growth.orders >= 0 ? "text-green-500" : "text-red-500")}>
                                            {formatGrowth(kpis.growth.orders)}
                                        </span>
                                        <span className="text-gray-400">Since Last period</span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Revenue */}
                            <Card className="border-none shadow-none bg-transparent">
                                <CardContent className="p-0 space-y-2">
                                    <div className="text-sm font-medium text-gray-500 flex items-center gap-2">
                                        Revenue
                                        <span className={cn("text-xs px-1.5 py-0.5 rounded", kpis.growth.revenue >= 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")}>
                                            {kpis.growth.revenue >= 0 ? "↑" : "↓"}
                                        </span>
                                    </div>
                                    <div className="text-5xl font-bold text-gray-900 tracking-tight">{formatCurrency(kpis.revenue)}</div>
                                    <div className="flex items-center gap-1 text-sm font-medium">
                                        <span className={cn(kpis.growth.revenue >= 0 ? "text-green-500" : "text-red-500")}>
                                            {formatGrowth(kpis.growth.revenue)}
                                        </span>
                                        <span className="text-gray-400">Since Last period</span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Avg Order */}
                            <Card className="border-none shadow-none bg-transparent">
                                <CardContent className="p-0 space-y-2">
                                    <div className="text-sm font-medium text-gray-500">Average Order</div>
                                    <div className="text-5xl font-bold text-gray-900 tracking-tight">{formatCurrency(kpis.avgOrderValue)}</div>
                                    <div className="flex items-center gap-1 text-sm font-medium">
                                        <span className={cn(kpis.growth.avgOrderValue >= 0 ? "text-green-500" : "text-red-500")}>
                                            {kpis.growth.avgOrderValue < 0 && "↓"} {formatGrowth(kpis.growth.avgOrderValue)}
                                        </span>
                                        <span className="text-gray-400">Since Last period</span>
                                    </div>
                                </CardContent>
                            </Card>
                        </>
                    ) : null}
                </div>

                {/* --- Visualizations --- */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                    {/* Sales Chart */}
                    <div className="space-y-6">
                        <h3 className="text-xl font-medium text-gray-900">Sales</h3>
                        <div className="h-[300px] w-full">
                            {loading ? (
                                <div className="h-full flex items-center justify-center">
                                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={salesData}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                        <XAxis
                                            dataKey="time"
                                            axisLine={true}
                                            tickLine={false}
                                            tick={{ fill: '#4b5563', fontSize: 12 }}
                                            stroke="#9ca3af"
                                            dy={10}
                                        />
                                        <YAxis
                                            axisLine={true}
                                            tickLine={false}
                                            tick={{ fill: '#4b5563', fontSize: 12 }}
                                            tickFormatter={(value) => `$${value}`}
                                            stroke="#9ca3af"
                                        />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#fff', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', borderRadius: '8px' }}
                                            cursor={{ stroke: '#9ca3af', strokeDasharray: '3 3' }}
                                            formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Revenue']}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="revenue"
                                            stroke="#3b82f6"
                                            strokeWidth={2}
                                            fillOpacity={1}
                                            fill="url(#colorRevenue)"
                                            activeDot={{ r: 6, strokeWidth: 0, fill: '#2563eb' }}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    {/* Category Chart */}
                    <div className="space-y-6">
                        <h3 className="text-xl font-medium text-gray-900">Top selling Category</h3>
                        <div className="h-[300px] w-full">
                            {loading ? (
                                <div className="h-full flex items-center justify-center">
                                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                                </div>
                            ) : categoryDistribution.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryDistribution}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={0}
                                            outerRadius={120}
                                            fill="#8884d8"
                                            dataKey="value"
                                            stroke="white"
                                            strokeWidth={2}
                                        >
                                            {categoryDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Legend
                                            layout="vertical"
                                            verticalAlign="middle"
                                            align="right"
                                            formatter={(value, entry: any) => (
                                                <span className="text-gray-600 font-medium ml-2">{value} <span className="text-gray-400 font-normal ml-1">{entry.payload.value}%</span></span>
                                            )}
                                            iconType="rect"
                                            iconSize={12}
                                        />
                                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-400">
                                    No category data available
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- Top Orders --- */}
                <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-teal-600 border-b border-gray-100 pb-2">Top Orders</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-xs text-gray-500 uppercase bg-gray-50/50">
                                <tr>
                                    <th className="px-4 py-3 font-semibold">Order</th>
                                    <th className="px-4 py-3 font-semibold">Session</th>
                                    <th className="px-4 py-3 font-semibold">Date</th>
                                    <th className="px-4 py-3 font-semibold">Customer</th>
                                    <th className="px-4 py-3 font-semibold">Cashier</th>
                                    <th className="px-4 py-3 font-semibold text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <>
                                        <TableRowSkeleton columns={6} />
                                        <TableRowSkeleton columns={6} />
                                        <TableRowSkeleton columns={6} />
                                        <TableRowSkeleton columns={6} />
                                    </>
                                ) : topOrders.length > 0 ? (
                                    topOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-4 py-3 font-medium text-blue-600">{order.orderNumber}</td>
                                            <td className="px-4 py-3 text-gray-600">{order.sessionName}</td>
                                            <td className="px-4 py-3 text-gray-600">{order.date}</td>
                                            <td className="px-4 py-3 text-gray-600">{order.customerName || "Walk-in"}</td>
                                            <td className="px-4 py-3 text-gray-600">{order.cashierName || "-"}</td>
                                            <td className="px-4 py-3 text-right font-semibold text-gray-900">{formatCurrency(order.total)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                                            No orders found for this period
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* --- Bottom Grid --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    {/* Top Product */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-blue-600 border-b border-blue-600 pb-2 inline-block">Top Product</h3>
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-gray-500 border-b border-transparent">
                                    <th className="text-left font-medium pb-2">Product</th>
                                    <th className="text-center font-medium pb-2">Qty</th>
                                    <th className="text-right font-medium pb-2">Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100/50">
                                {loading ? (
                                    <>
                                        <TableRowSkeleton columns={3} />
                                        <TableRowSkeleton columns={3} />
                                        <TableRowSkeleton columns={3} />
                                        <TableRowSkeleton columns={3} />
                                    </>
                                ) : topProducts.length > 0 ? (
                                    topProducts.map((p, i) => (
                                        <tr key={p.id} className={cn("hover:bg-gray-50", i % 2 === 0 ? "bg-gray-50/50" : "bg-white")}>
                                            <td className="py-2 px-2 text-gray-800">{p.name}</td>
                                            <td className="py-2 px-2 text-center text-gray-600">{p.quantity}</td>
                                            <td className="py-2 px-2 text-right font-medium text-gray-900">{formatCurrency(p.revenue)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={3} className="py-8 text-center text-gray-400">
                                            No product data available
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Top Category */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-blue-600 border-b border-blue-600 pb-2 inline-block">Top Category</h3>
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-gray-500">
                                    <th className="text-left font-medium pb-2">Category</th>
                                    <th className="text-right font-medium pb-2">Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100/50">
                                {loading ? (
                                    <>
                                        <TableRowSkeleton columns={2} />
                                        <TableRowSkeleton columns={2} />
                                        <TableRowSkeleton columns={2} />
                                        <TableRowSkeleton columns={2} />
                                    </>
                                ) : topCategories.length > 0 ? (
                                    topCategories.map((c, i) => (
                                        <tr key={c.id} className={cn("hover:bg-gray-50", i % 2 === 0 ? "bg-gray-50/50" : "bg-white")}>
                                            <td className="py-2 px-2 text-gray-800">{c.name}</td>
                                            <td className="py-2 px-2 text-right font-medium text-gray-900">{formatCurrency(c.revenue)}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={2} className="py-8 text-center text-gray-400">
                                            No category data available
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="h-12"></div>
            </main>
        </div>
    )
}
