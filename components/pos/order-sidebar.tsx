
"use client"

import { useState } from "react"
import { Search, User, StickyNote } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn, formatCurrency } from "@/lib/utils"
import { Numpad } from "./numpad"
import { PaymentOverlay } from "./payment-overlay"

export interface OrderItem {
    id: string
    name: string
    quantity: number
    price: number
    notes?: string
}

interface OrderSidebarProps {
    items: OrderItem[]
    total: number
    tableNumber?: string
    paymentMethods: { id: string, name: string, type: string, upiId?: string | null }[]
    onSend: () => void
    onSearch: (query: string) => void
    searchValue: string
    selectedItemId?: string | null
    onSelectItem?: (id: string) => void
    onNumpadClick?: (key: string) => void
    onPaymentComplete: (data: any) => void
}

export function OrderSidebar({
    items,
    total,
    tableNumber,
    paymentMethods,
    onSend,
    onSearch,
    searchValue,
    selectedItemId,
    onSelectItem,
    onNumpadClick,
    onPaymentComplete
}: OrderSidebarProps) {
    const [showPayment, setShowPayment] = useState(false)

    return (
        <div className="flex flex-col h-full bg-white border-l border-border shadow-sm relative overflow-hidden">
            {showPayment && (
                <PaymentOverlay
                    total={total}
                    items={items}
                    tableNumber={tableNumber}
                    paymentMethods={paymentMethods}
                    onClose={() => setShowPayment(false)}
                    onValidate={(data) => {
                        console.log("Payment Validated", data)
                        setShowPayment(false)
                        if (data) onPaymentComplete(data)
                    }}
                />
            )}

            {/* Search Bar */}
            <div className="p-4 border-b border-border/50">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search product..."
                        value={searchValue}
                        onChange={(e) => onSearch(e.target.value)}
                        className="pl-9 bg-muted/20 border-border/50 focus-visible:ring-primary/20 transition-all font-serif"
                    />
                </div>
            </div>

            {/* Order Items List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground/50 space-y-2">
                        <span className="text-4xl">🛒</span>
                        <p>Cart is empty</p>
                    </div>
                ) : (
                    items.map((item) => (
                        <div
                            key={item.id}
                            onClick={() => onSelectItem?.(item.id)}
                            className={cn(
                                "group relative pr-4 pl-3 py-3 rounded-lg border transition-all cursor-pointer",
                                selectedItemId === item.id
                                    ? "bg-blue-50 border-blue-200 shadow-sm ring-1 ring-blue-200"
                                    : "bg-transparent border-transparent hover:bg-zinc-50 hover:border-zinc-200"
                            )}
                        >
                            <div className="flex justify-between items-start text-sm">
                                <div className="flex gap-3 font-medium items-center">
                                    <span className={cn(
                                        "min-w-[1.5rem] text-center font-bold px-1.5 py-0.5 rounded",
                                        selectedItemId === item.id ? "bg-blue-100 text-blue-700" : "bg-zinc-100 text-muted-foreground"
                                    )}>
                                        {item.quantity}
                                    </span>
                                    <span className="text-foreground text-base">{item.name}</span>
                                </div>
                                <span className="font-bold text-foreground text-base">{formatCurrency(item.price * item.quantity)}</span>
                            </div>
                            {item.notes && (
                                <div className="pl-11 text-xs text-muted-foreground italic mt-1">
                                    Notes: {item.notes}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {/* Bottom Controls Section */}
            <div className="mt-auto bg-white p-4 space-y-4 border-t border-border shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-10">
                {/* Total */}
                <div className="flex justify-between items-end mb-2 px-1">
                    <span className="text-xl font-serif text-muted-foreground">Total</span>
                    <span className="text-4xl font-bold font-serif text-zinc-900">{formatCurrency(total)}</span>
                </div>

                

                {/* Numpad */}
                <Numpad onKeyPress={(key) => onNumpadClick?.(key)} />

                <Separator className="bg-border/50" />

                {/* Main Actions */}
                <div className="grid grid-cols-[1fr_2fr] gap-3">
                    <Button
                        variant="secondary"
                        onClick={onSend}
                        disabled={items.length === 0}
                        className="h-14 flex flex-col items-center justify-center gap-0 bg-primary/90 text-primary-foreground hover:bg-primary rounded-lg shadow-sm disabled:opacity-50"
                    >
                        <span className="text-lg font-serif">Send</span>
                        <span className="text-xs opacity-80 font-sans">Qty: {items.reduce((acc, i) => acc + i.quantity, 0)}</span>
                    </Button>
                    <Button
                        className="h-14 text-xl font-serif bg-muted text-foreground border border-border hover:bg-muted/80 shadow-sm rounded-lg"
                        onClick={() => setShowPayment(true)}
                    >
                        Payment
                    </Button>
                </div>
            </div>
        </div>
    )
}
