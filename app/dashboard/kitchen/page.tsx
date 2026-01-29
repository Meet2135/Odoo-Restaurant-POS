"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/dashboard/Navbar"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button as UIButton } from "@/components/ui/button"
import { Clock, CheckCircle, PlayCircle, ChefHat, XCircle } from "lucide-react"

enum KitchenStatus {
  TO_COOK = "TO_COOK",
  PREPARING = "PREPARING",
  COMPLETED = "COMPLETED"
}

interface Order {
    id: string
    orderNumber: string
    kitchenStatus: KitchenStatus
    createdAt: string
    table?: { number: string }
    items: { quantity: number, name: string, notes?: string }[]
}

export default function KitchenPage() {
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)

    const fetchOrders = async () => {
        try {
            const res = await fetch("/api/kitchen/orders")
            if (res.ok) {
                const data = await res.json()
                setOrders(data)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchOrders()
        const interval = setInterval(fetchOrders, 10000) // Poll every 10s
        return () => clearInterval(interval)
    }, [])

    const updateStatus = async (orderId: string, status: KitchenStatus) => {
        // Optimistic update
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, kitchenStatus: status } : o).filter(o => status !== KitchenStatus.COMPLETED || o.id === orderId)) 
        // Note: We might want to keep completed visible for a moment or move to another list. 
        // For now, if completed, it will disappear on next fetch (since API filters not completed).
        // Let's rely on API for removal mostly, but optimistic update helps responsiveness.
        
        try {
            await fetch("/api/kitchen/orders", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId, status })
            })
            // fetchOrders() // REMOVED: Rely on optimistic update and background polling to prevent lag
        } catch (e) {
            console.error("Failed to update", e)
        }
    }

    const toCook = orders.filter(o => o.kitchenStatus === KitchenStatus.TO_COOK)
    const preparing = orders.filter(o => o.kitchenStatus === KitchenStatus.PREPARING)

    return (
        <div className="min-h-screen bg-zinc-50 flex flex-col">
            <Navbar />
            <main className="flex-1 p-6 md:p-8 overflow-hidden h-full flex flex-col">
                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <ChefHat className="h-8 w-8 text-orange-600" />
                        Kitchen Display System
                    </h1>
                    <div className="text-sm text-muted-foreground flex gap-4">
                        <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-red-500"></div> To Cook: {toCook.length}</span>
                        <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full bg-yellow-500"></div> Preparing: {preparing.length}</span>
                    </div>
                </div>

                <div className="flex flex-1 gap-6 overflow-hidden">
                    {/* To Cook Column */}
                    <div className="flex-1 flex flex-col bg-red-50/50 rounded-xl border border-red-100 p-4">
                        <h2 className="text-lg font-semibold text-red-700 mb-4 flex items-center gap-2">
                             To Cook
                            <Badge variant="secondary" className="bg-red-100 text-red-700">{toCook.length}</Badge>
                        </h2>
                        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                            {toCook.map(order => (
                                <OrderCard key={order.id} order={order} onAction={() => updateStatus(order.id, KitchenStatus.PREPARING)} actionLabel="Start Cooking" variant="default" onCancel={() => updateStatus(order.id, "CANCELLED" as KitchenStatus)} />
                            ))}
                        </div>
                    </div>

                    {/* Preparing Column */}
                    <div className="flex-1 flex flex-col bg-yellow-50/50 rounded-xl border border-yellow-100 p-4">
                        <h2 className="text-lg font-semibold text-yellow-700 mb-4 flex items-center gap-2">
                             Preparing
                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">{preparing.length}</Badge>
                        </h2>
                        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                            {preparing.map(order => (
                                <OrderCard key={order.id} order={order} onAction={() => updateStatus(order.id, KitchenStatus.COMPLETED)} actionLabel="Complete" variant="secondary" onCancel={() => updateStatus(order.id, "CANCELLED" as KitchenStatus)} />
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}

function OrderCard({ order, onAction, actionLabel, variant, onCancel }: { order: Order, onAction: () => void, actionLabel: string, variant: "default" | "secondary", onCancel?: () => void }) {
    const elapsedMinutes = Math.floor((new Date().getTime() - new Date(order.createdAt).getTime()) / 60000);
    
    return (
        <Card className="shadow-sm border-l-4 border-l-primary/40 overflow-hidden">
            <CardHeader className="pb-2 bg-white">
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-lg">#{order.orderNumber}</CardTitle>
                        <p className="text-sm font-medium text-muted-foreground mt-1">
                            Table: {order.table?.number || "N/A"}
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                         <Badge variant="outline" className="flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {elapsedMinutes}m
                        </Badge>
                        {onCancel && (
                             <UIButton 
                                size="sm" 
                                variant="ghost" 
                                className="h-6 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if(confirm("Cancel this order?")) onCancel();
                                }}
                            >
                                <XCircle className="h-4 w-4 mr-1" /> Cancel
                            </UIButton>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="py-2 bg-white/50">
                <div className="space-y-1">
                    {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm py-1 border-b border-dashed last:border-0 border-zinc-100">
                            <span className="font-medium text-zinc-700">{item.quantity} x {item.name}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="pt-2 pb-3 bg-white">
                <UIButton 
                    className="w-full gap-2" 
                    variant={variant === "secondary" ? "default" : "secondary"} // Toggle style
                    onClick={onAction}
                >
                    {variant === "default" ? <PlayCircle className="h-4 w-4"/> : <CheckCircle className="h-4 w-4"/>}
                    {actionLabel}
                </UIButton>
            </CardFooter>
        </Card>
    )
}
