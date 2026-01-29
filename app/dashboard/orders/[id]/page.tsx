"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/dashboard/Navbar"
import { Button } from "@/components/ui/button"
import { cn, formatCurrency } from "@/lib/utils"
import { ChevronLeft, Loader2 } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"

export default function OrderDetailPage() {
    const params = useParams()
    const id = params.id as string

    const [order, setOrder] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        setIsLoading(true)
        fetch(`/api/dashboard/orders/${id}`)
            .then(res => res.json())
            .then(data => {
                if (data.error) {
                    console.error(data.error)
                } else {
                    setOrder(data)
                }
            })
            .catch(err => console.error(err))
            .finally(() => setIsLoading(false))
    }, [id])

    if (isLoading) {
        return (
            <div className="min-h-screen bg-muted/40 flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            </div>
        )
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-muted/40 flex flex-col">
                <Navbar />
                <div className="flex-1 p-8 container mx-auto text-center">
                    <h1 className="text-xl font-bold">Order not found</h1>
                    <Link href="/dashboard/orders">
                        <Button variant="link">Back to Orders</Button>
                    </Link>
                </div>
            </div>
        )
    }

    const subTotal = order.items.reduce((acc: number, item: any) => acc + (item.quantity * item.price), 0)
    // Assuming tax is calculated or stored. Using flat 5% if not present or item level.
    // For now, let's sum item totals.
    // Ideally tax info should be in the order or items.
    
    // Simplification: Using order.totalAmount from DB which is final.
    const finalTotal = order.totalAmount
    const taxTotal = finalTotal - subTotal // Rough estimate if not stored

    return (
        <div className="min-h-screen bg-muted/40 flex flex-col">
            <Navbar />

            <main className="flex-1 p-8 container mx-auto max-w-7xl">
                <div className="flex flex-col gap-6">
                    {/* Header / Breadcrumb */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/dashboard/orders">
                                <Button variant="outline" size="icon" className="h-8 w-8 bg-card border-border">
                                    <ChevronLeft className="h-4 w-4" />
                                </Button>
                            </Link>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">Order {order.orderNumber}</h1>
                        </div>

                        {/* Status Indicator */}
                        <div className="flex bg-card rounded-md p-1 border border-border shadow-sm">
                             <Badge 
                                variant={order.status === 'PAID' ? 'default' : 'secondary'}
                                className="text-base px-4 py-1"
                             >
                                {order.status}
                             </Badge>
                        </div>
                    </div>

                    {/* Content Card */}
                    <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
                        <div className="p-6 space-y-8">
                            {/* Order Info Grid */}
                            <div className="grid gap-6 max-w-2xl">
                                <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                    <span className="font-medium text-foreground">Order number</span>
                                    <span className="text-muted-foreground">{order.orderNumber}</span>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                    <span className="font-medium text-foreground">Date</span>
                                    <span className="text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()}</span>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                    <span className="font-medium text-foreground">Session</span>
                                    {/* Link to Session if needed, or just ID */}
                                    <span className="text-muted-foreground">{order.session?.id.slice(0, 8)}...</span>
                                </div>
                                <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                                    <span className="font-medium text-foreground">Customer</span>
                                    <span className="text-muted-foreground">{order.user?.name || "Walk-in Customer"}</span>
                                </div>
                            </div>

                            {/* Order Items List */}
                            <div className="rounded-lg border border-border overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-muted/50 border-b border-border">
                                        <tr>
                                            <th className="h-10 px-4 text-left font-medium text-muted-foreground">Product</th>
                                            <th className="h-10 px-4 text-center font-medium text-muted-foreground">QTY</th>
                                            <th className="h-10 px-4 text-right font-medium text-muted-foreground">Price</th>
                                            <th className="h-10 px-4 text-center font-medium text-muted-foreground">Tax</th>
                                            <th className="h-10 px-4 text-center font-medium text-muted-foreground">UOM</th>
                                            <th className="h-10 px-4 text-right font-medium text-muted-foreground">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {order.items.map((item: any, i: number) => {
                                            const rowTotal = item.quantity * item.price
                                            return (
                                                <tr key={i} className="bg-card hover:bg-muted/30 transition-colors">
                                                    <td className="p-4 font-medium text-foreground">
                                                        {item.name || item.product?.name} 
                                                    </td>
                                                    <td className="p-4 text-center text-foreground">{item.quantity}</td>
                                                    <td className="p-4 text-right text-foreground">{formatCurrency(item.price)}</td>
                                                    <td className="p-4 text-center text-muted-foreground">{item.product?.taxRate || 5}%</td>
                                                    <td className="p-4 text-center text-muted-foreground">{item.product?.unit || "Units"}</td>
                                                    <td className="p-4 text-right font-medium text-foreground">{formatCurrency(rowTotal)}</td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>

                                {/* Footer Summary */}
                                <div className="border-t border-border bg-muted/10 p-4 space-y-2">
                                    <div className="flex justify-end gap-12 font-medium text-sm">
                                        <span className="text-muted-foreground">Subtotal</span>
                                        <span className="text-foreground">{formatCurrency(subTotal)}</span>
                                    </div>
                                    <div className="flex justify-end gap-12 font-medium text-sm">
                                        <span className="text-muted-foreground">Tax (Approx):</span>
                                        <span className="text-foreground">{formatCurrency(taxTotal)}</span>
                                    </div>
                                    <div className="flex justify-end gap-12 font-bold text-base pt-2">
                                        <span className="text-foreground">Final Total</span>
                                        <span className="text-foreground">{formatCurrency(finalTotal)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
