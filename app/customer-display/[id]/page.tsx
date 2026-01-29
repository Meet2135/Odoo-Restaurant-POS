"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn, formatCurrency } from "@/lib/utils"
import { CheckCircle2, ShoppingBag, Utensils } from "lucide-react"
import { QRCodeCanvas } from "qrcode.react"
import { useParams } from "next/navigation"
import { useState, useEffect } from "react"
import Link from "next/link"

export default function CustomerDisplayPage() {
    const params = useParams()
    const tableId = params.id as string

    // States: 'cart' | 'payment' | 'success'
    const [viewState, setViewState] = useState<'cart' | 'payment' | 'success'>('cart')
    const [order, setOrder] = useState<any>(null)
    const [merchantVpa, setMerchantVpa] = useState<string>("")
    const [loading, setLoading] = useState(true)

    // Polling for Active Order
    useEffect(() => {
        if (!tableId) return;

        const fetchOrder = async () => {
             try {
                 const res = await fetch(`/api/pos/tables/${tableId}/active-order`);
                 if (res.ok) {
                     const data = await res.json();
                     setOrder(data.order);
                     setMerchantVpa(data.merchantVpa || ""); // Fallback to empty if not configured
                     
                     // If order is PAID, we can maybe show success?
                     // For now, if status matches PAID, let's auto-switch to success view if not already there?
                     // Or rely on manual flow? 
                     // Let's check status.
                     if (data.order?.status === 'PAID') {
                         setViewState('success')
                     } else if (data.order && viewState === 'success' && data.order.status !== 'PAID') {
                         // New order started?
                         setViewState('cart')
                     }
                 } else {
                     setOrder(null); // No active order found
                 }
             } catch (e) {
                 console.error("Failed to fetch active order", e);
             } finally {
                 setLoading(false);
             }
        };

        fetchOrder();
        const interval = setInterval(fetchOrder, 2000); // Poll every 2 seconds for real-time feel
        return () => clearInterval(interval);
    }, [tableId, viewState]); // Added viewState dependency to react to status changes safely


    const paymentLink = (order && merchantVpa) ? `upi://pay?pa=${merchantVpa}&pn=RestroBit&am=${order.totalAmount}&cu=INR` : "";

    const handleGenerateQR = () => {
        if (merchantVpa && order) {
            setViewState('payment')
        } else {
            console.warn("Cannot generate QR: No Merchant VPA or Order")
            // Ideally toast error here
        }
    }

    // Derived state for display
    const currentItems = order?.items || [];
    const subTotal = order?.totalAmount || 0;
    const total = order?.totalAmount || 0;

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden font-sans flex-col">
            {/* --- Top Navbar --- */}
            <nav className="border-b bg-white flex-none">
                <div className="flex h-16 items-center px-6 gap-4">
                    <div className="text-xl font-serif font-bold text-primary">
                        RestroBit POS
                    </div>

                    {/* Center Navigation */}
                    <div className="flex flex-1 items-center justify-center">
                        <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
                            
                        </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground bg-muted/20 px-3 py-1 rounded-full">
                        <Utensils className="h-4 w-4" />
                        <span>Table {tableId}</span>
                    </div>
                </div>
            </nav>

            {/* --- Main Content --- */}
            <div className="flex-1 bg-muted/10 relative overflow-hidden flex flex-col">

                {loading ? (
                    <div className="flex items-center justify-center h-full">
                         <div className="animate-pulse text-muted-foreground">Loading...</div>
                    </div>
                ) : !order ? (
                     <div className="flex flex-col items-center justify-center h-full text-muted-foreground space-y-4">
                         <div className="h-24 w-24 rounded-full bg-muted/20 flex items-center justify-center">
                            <Utensils className="h-10 w-10 opacity-30" />
                         </div>
                         <h2 className="text-2xl font-serif text-foreground">Welcome to RestroBit</h2>
                         <p>Waiting for your order...</p>
                     </div>
                ) : (
                    <>
                        {/* View: Cart / Order Details */}
                        {viewState === 'cart' && (
                            <div className="h-full flex flex-col p-4 md:p-8 max-w-4xl mx-auto w-full justify-center">
                                <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden flex-1 max-h-[800px] flex flex-col">
                                    {/* Header */}
                                    <div className="p-6 border-b border-border bg-muted/5 flex items-center justify-between">
                                        <div className="space-y-1">
                                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                                <ShoppingBag className="h-5 w-5 text-primary" />
                                                Your Order
                                            </h2>
                                            <p className="text-xs text-muted-foreground">Order #{order.orderNumber}</p>
                                        </div>
                                        <span className={cn(
                                            "px-2.5 py-0.5 rounded-full text-xs font-medium border",
                                            order.status === "CONFIRMED" ? "bg-blue-50 text-blue-700 border-blue-200" :
                                            order.status === "PAID" ? "bg-green-50 text-green-700 border-green-200" :
                                            "bg-zinc-100 text-zinc-700 border-zinc-200"
                                        )}>
                                            {order.status}
                                        </span>
                                    </div>

                                    {/* Items List */}
                                    <div className="flex-1 overflow-auto p-6 space-y-6">
                                        {currentItems.map((item: any, idx: number) => (
                                            <div key={idx} className="flex items-center justify-between text-lg group">
                                                <div className="flex items-center gap-4">
                                                    <div className="h-12 w-12 bg-blue-100/50 rounded-lg flex items-center justify-center text-blue-600">
                                                        <div className="h-6 w-6 bg-blue-500 rounded-sm opacity-50" />
                                                    </div>
                                                    <span className="font-medium text-foreground">{item.quantity} x {item.name}</span>
                                                </div>
                                                <span className="font-semibold text-foreground">{formatCurrency(item.price)}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Totals Section */}
                                    <div className="bg-muted/5 p-8 space-y-3 border-t border-border">
                                        <div className="flex justify-between items-center text-lg text-muted-foreground">
                                            <span>Sub Total:</span>
                                            <span className="font-medium text-foreground">{formatCurrency(subTotal)}</span>
                                        </div>
                                        <Separator className="my-2" />
                                        <div className="flex justify-between items-center text-3xl font-bold text-foreground mt-2">
                                            <span>Total:</span>
                                            <span>{formatCurrency(total)}</span>
                                        </div>

                                        {merchantVpa ? (
                                            <Button
                                                className="w-full mt-6 h-14 text-lg font-bold shadow-md hover:shadow-lg transition-all"
                                                size="lg"
                                                onClick={handleGenerateQR}
                                                disabled={order.status === "PAID"}
                                            >
                                                {order.status === "PAID" ? "Order Paid" : "Proceed to Payment"}
                                            </Button>
                                        ) : (
                                            <div className="mt-6 text-center text-yellow-600 text-sm bg-yellow-50 p-2 rounded">
                                                Online payment unavailable (No VPA configured)
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* View: Payment (QR Code) */}
                        {viewState === 'payment' && (
                            <div className="h-full flex flex-col items-center justify-center p-12 animate-in fade-in zoom-in duration-300">
                                <Card className="w-full max-w-md p-8 text-center space-y-8 bg-white shadow-xl border-dashed border-2">
                                    <div className="space-y-2">
                                        <h2 className="text-2xl font-bold">Scan to Pay</h2>
                                        <p className="text-muted-foreground">Use your UPI app to complete payment</p>
                                    </div>

                                    <div className="flex justify-center py-4">
                                        {paymentLink ? (
                                            <QRCodeCanvas
                                                value={paymentLink}
                                                size={200}
                                                level="M"
                                                className="h-48 w-48 text-foreground"
                                            />
                                        ) : (
                                            <div className="h-48 w-48 bg-muted flex items-center justify-center text-muted-foreground">
                                                QR Error
                                            </div>
                                        )}
                                    </div>
                                    
                                    {merchantVpa && (
                                         <p className="text-xs text-muted-foreground font-mono">{merchantVpa}</p>
                                    )}

                                    <div className="text-3xl font-bold text-primary">
                                        {formatCurrency(total)}
                                    </div>

                                    <Button
                                        className="w-full"
                                        variant="ghost"
                                        onClick={() => setViewState('cart')}
                                    >
                                        Back to Order
                                    </Button>
                                </Card>
                            </div>
                        )}

                        {/* View: Success */}
                        {viewState === 'success' && (
                            <div className="h-full flex flex-col items-center justify-center p-12 animate-in fade-in slide-in-from-bottom-4 duration-500 text-center">
                                <div className="mb-8">
                                    <CheckCircle2 className="h-24 w-24 text-green-500 drop-shadow-lg" />
                                </div>

                                <h1 className="text-5xl font-serif text-foreground mb-4">
                                    Thank you!
                                </h1>
                                <p className="text-xl text-muted-foreground mb-12">
                                    Your order has been paid successfully.
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
