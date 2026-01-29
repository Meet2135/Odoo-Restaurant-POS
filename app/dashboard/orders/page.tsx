"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/dashboard/Navbar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Search, ChevronDown, Trash2, Archive, Filter } from "lucide-react"
import { useRouter } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

type Order = {
    id: string
    orderNo: string
    session: string
    date: string
    total: string
    customer: string
    status: "Draft" | "Paid"
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([])
    const [selectedOrders, setSelectedOrders] = useState<string[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const router = useRouter()

    // Filters
    const [posId, setPosId] = useState<string>("all")
    const [sessionId, setSessionId] = useState<string>("all")

    // Fetch Orders
    useEffect(() => {
        setIsLoading(true)
        const params = new URLSearchParams()
        if (posId !== "all") params.append("posId", posId)
        if (sessionId !== "all") params.append("session", sessionId)

        fetch(`/api/dashboard/orders?${params.toString()}`)
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setOrders(data)
                } else {
                    toast.error("Failed to load orders")
                }
            })
            .catch(err => {
                console.error(err)
                toast.error("Error loading orders")
            })
            .finally(() => setIsLoading(false))
    }, [posId, sessionId])

    const toggleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedOrders(orders.map(o => o.id))
        } else {
            setSelectedOrders([])
        }
    }

    const toggleSelectOrder = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedOrders([...selectedOrders, id])
        } else {
            setSelectedOrders(selectedOrders.filter(oId => oId !== id))
        }
    }

    const handleDelete = () => {
        // Implement delete API call here
        toast.info("Delete functionality not yet connected to API")
    }

    const handleRowClick = (order: Order) => {
        router.push(`/dashboard/orders/${order.id}`)
    }

    return (
        <div className="min-h-screen bg-muted/40 flex flex-col">
            <Navbar />

            <main className="flex-1 p-8 container mx-auto max-w-7xl">
                <div className="flex flex-col gap-6">
                    {/* Header Controls */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">Orders</h1>
                        </div>
                        
                        <div className="flex items-center gap-2">
                             {/* POS Filter Stub - would fetch real terminals in future */}
                             <Select value={posId} onValueChange={setPosId}>
                                <SelectTrigger className="w-[180px] bg-card">
                                    <SelectValue placeholder="Filter by POS" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All POS</SelectItem>
                                    <SelectItem value="1">Main Bar</SelectItem>
                                    {/* Fetch dynamic POS list here */}
                                </SelectContent>
                            </Select>

                             {/* Session Filter Stub */}
                             <Select value={sessionId} onValueChange={setSessionId}>
                                <SelectTrigger className="w-[180px] bg-card">
                                    <SelectValue placeholder="Filter by Session" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Sessions</SelectItem>
                                    {/* Fetch dynamic Sessions list here */}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center gap-2 bg-card p-2 rounded-md border border-border shadow-sm w-fit">
                        {selectedOrders.length > 0 && (
                            <div className="flex items-center gap-2 mr-2">
                                <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-semibold">{selectedOrders.length} Selected</span>
                            </div>
                        )}

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" className="h-8 gap-1 bg-card border-border">
                                    Action <ChevronDown className="h-3 w-3" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                                <DropdownMenuItem>
                                    <Archive className="mr-2 h-4 w-4" /> Posted
                                    <span className="ml-auto text-xs text-muted-foreground uppercase">Archived</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive">
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* Orders Table */}
                    <div className="rounded-md border border-border bg-card shadow-sm overflow-hidden">
                        {isLoading ? (
                            <div className="p-8 text-center text-muted-foreground">Loading orders...</div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-muted/50 border-b border-border">
                                    <tr>
                                        <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground w-[40px]">
                                            <Checkbox
                                                checked={selectedOrders.length === orders.length && orders.length > 0}
                                                onCheckedChange={(c) => toggleSelectAll(c as boolean)}
                                            />
                                        </th>
                                        <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Order No</th>
                                        <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Session</th>
                                        <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Date</th>
                                        <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Total</th>
                                        <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Customer</th>
                                        <th className="h-10 px-4 text-left align-middle font-medium text-muted-foreground">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {orders.map((order) => (
                                        <tr
                                            key={order.id}
                                            className="hover:bg-muted/50 transition-colors cursor-pointer"
                                            onClick={() => handleRowClick(order)}
                                        >
                                            <td className="p-4 align-middle" onClick={(e) => e.stopPropagation()}>
                                                <Checkbox
                                                    checked={selectedOrders.includes(order.id)}
                                                    onCheckedChange={(c) => toggleSelectOrder(order.id, c as boolean)}
                                                />
                                            </td>
                                            <td className="p-4 align-middle font-medium text-foreground">{order.orderNo}</td>
                                            <td className="p-4 align-middle text-muted-foreground">{order.session || "-"}</td>
                                            <td className="p-4 align-middle text-muted-foreground">{order.date}</td>
                                            <td className="p-4 align-middle font-medium text-foreground">{order.total}</td>
                                            <td className="p-4 align-middle text-foreground">{order.customer}</td>
                                            <td className="p-4 align-middle">
                                                <Badge variant={order.status === "Draft" ? "outline" : "default"} className={order.status === "Paid" ? "bg-green-100 text-green-800 hover:bg-green-200 border-green-200" : ""}>
                                                    {order.status}
                                                </Badge>
                                            </td>
                                        </tr>
                                    ))}
                                    {orders.length === 0 && (
                                        <tr>
                                            <td colSpan={7} className="p-8 text-center text-muted-foreground">No orders found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}
