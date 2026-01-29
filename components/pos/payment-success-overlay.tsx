"use client"

import { useState, useEffect } from "react"
import { Check, Mail, Printer, ArrowRight, Receipt, CreditCard, Banknote, Store, Calendar, Clock, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface PaymentMethod {
    type: "Cash" | "Card" | "Digital"
    amount: number
    lastFour?: string
}

interface OrderItemSummary {
    id: string
    name: string
    quantity: number
    price: number
}

export interface PaymentSuccessData {
    orderId: string
    totalAmount: number
    paymentMethods: PaymentMethod[]
    items: OrderItemSummary[]
    customerName?: string
    tableNumber?: string
    timestamp: Date
    change?: number
}

interface PaymentSuccessOverlayProps {
    data: PaymentSuccessData
    onContinue: () => void
    onBack?: () => void
    onEmailReceipt?: () => void
    onPrintReceipt?: () => void
}

export function PaymentSuccessOverlay({
    data,
    onContinue,
    onBack,
    onEmailReceipt,
    onPrintReceipt
}: PaymentSuccessOverlayProps) {
    const [phase, setPhase] = useState<"confirm" | "success">("confirm")
    const [isEmailSending, setIsEmailSending] = useState(false)
    const [isPrinting, setIsPrinting] = useState(false)
    const [emailSent, setEmailSent] = useState(false)

    // Auto-advance to success if no confirmation needed (optional logic, keeping manual for now based on previous code)

    const handleEmailReceipt = async () => {
        setIsEmailSending(true)
        await new Promise(resolve => setTimeout(resolve, 1500))
        setIsEmailSending(false)
        setEmailSent(true)
        onEmailReceipt?.()
    }

    const handlePrintReceipt = async () => {
        setIsPrinting(true)
        await new Promise(resolve => setTimeout(resolve, 1000))
        setIsPrinting(false)
        onPrintReceipt?.()
    }

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        })
    }

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        })
    }

    const getPaymentIcon = (type: PaymentMethod["type"]) => {
        switch (type) {
            case "Cash":
                return <Banknote className="h-4 w-4" />
            case "Card":
            case "Digital":
                return <CreditCard className="h-4 w-4" />
            default:
                return <Receipt className="h-4 w-4" />
        }
    }

    const handleBackToPayments = () => {
        if (phase === "confirm" && onBack) {
            onBack()
            return
        }
        setPhase("confirm")
    }

    return (
        <Dialog open>
            <DialogContent
                showCloseButton={false}
                className="max-w-xl w-full p-0 overflow-hidden sm:rounded-2xl border-none shadow-2xl bg-card"
            >
                <DialogTitle className="sr-only">
                    {phase === 'confirm' ? 'Confirm Payment' : 'Payment Successful'}
                </DialogTitle>

                {phase === 'confirm' ? (
                    <div className="flex flex-col h-full max-h-[90vh]">
                        {/* Header */}
                        <div className="p-6 pb-4 border-b">
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="text-2xl font-bold tracking-tight">Confirm Payment</h2>
                                <Button size="sm" variant="ghost" onClick={handleBackToPayments} className="gap-2">
                                    <ArrowLeft className="w-4 h-4" /> Back
                                </Button>
                            </div>
                            <p className="text-muted-foreground">Review transaction details before finalizing.</p>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Total Amount Hero */}
                            <div className="flex flex-col items-center justify-center py-6 bg-muted/30 rounded-xl border border-border/50">
                                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Total Amount</span>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-bold text-muted-foreground">$</span>
                                    <span className="text-6xl font-extrabold tracking-tighter text-foreground">
                                        {data.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                </div>
                                {data.change && data.change > 0 && (
                                    <div className="mt-2 text-sm font-medium bg-success/15 text-success px-3 py-1 rounded-full">
                                        Change Due: ${data.change.toFixed(2)}
                                    </div>

                                )}
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase">Order ID</span>
                                    <p className="font-mono font-medium">{data.orderId}</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase">Table</span>
                                    <p className="font-medium">{data.tableNumber || "N/A"}</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase">Items</span>
                                    <p className="font-medium">{data.items.reduce((acc, item) => acc + item.quantity, 0)} items</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs text-muted-foreground uppercase">Methods</span>
                                    <p className="font-medium">{data.paymentMethods.length}</p>
                                </div>
                            </div>

                            <Separator />

                            {/* Payment Methods List */}
                            <div className="space-y-3">
                                <h3 className="text-sm font-semibold text-foreground">Payment Breakdown</h3>
                                <div className="space-y-2">
                                    {data.paymentMethods.map((method, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border border-border/50">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-background rounded-full shadow-sm text-foreground">
                                                    {getPaymentIcon(method.type)}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-sm">{method.type}</span>
                                                    {method.lastFour && (
                                                        <span className="text-xs text-muted-foreground">•••• {method.lastFour}</span>
                                                    )}
                                                </div>
                                            </div>
                                            <span className="font-bold font-mono">
                                                ${method.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="p-6 border-t bg-muted/10">
                            <Button
                                size="lg"
                                className="w-full text-lg h-12 shadow-lg"
                                onClick={() => setPhase('success')}
                            >
                                Finalize Payment
                                <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col h-full max-h-[90vh]">
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-6">

                            {/* Success Icon Animation */}
                            <div className="relative">
                                <div className="absolute inset-0 bg-success/20 blur-xl rounded-full animate-pulse" />
                                <div className="relative w-24 h-24 bg-success rounded-full flex items-center justify-center shadow-2xl shadow-success/40 animate-in zoom-in duration-300">
                                    <Check className="w-12 h-12 text-primary-foreground stroke-[3]" />
                                </div>
                            </div>


                            <div className="space-y-2 animate-in slide-in-from-bottom-4 duration-500 delay-150 fill-mode-backwards">
                                <h2 className="text-3xl font-bold tracking-tight text-foreground">Payment Successful</h2>
                                <p className="text-muted-foreground">The transaction has been completed successfully.</p>
                            </div>

                            <div className="w-full max-w-sm bg-muted/30 p-6 rounded-2xl border border-border/50 space-y-4 animate-in slide-in-from-bottom-4 duration-500 delay-200 fill-mode-backwards">
                                <div className="flex justify-between items-center text-lg font-medium">
                                    <span>Total Paid</span>
                                    <span className="font-bold text-2xl">${data.totalAmount.toFixed(2)}</span>
                                </div>
                                {data.change && data.change > 0 && (
                                    <div className="flex justify-between items-center text-sm text-muted-foreground pt-2 border-t border-border/50">
                                        <span>Change Returned</span>
                                        <span className="font-medium text-foreground">${data.change.toFixed(2)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3 w-full max-w-sm animate-in slide-in-from-bottom-4 duration-500 delay-300 fill-mode-backwards">
                                <Button
                                    variant="outline"
                                    className={cn("h-12 border-muted-foreground/20", emailSent && "text-success border-success/30 bg-success/10")}

                                    onClick={handleEmailReceipt}
                                    disabled={isEmailSending || emailSent}
                                >
                                    {isEmailSending ? <span className="animate-pulse">Sending...</span> : emailSent ? "Sent!" : (
                                        <>
                                            <Mail className="w-4 h-4 mr-2" /> Email
                                        </>
                                    )}
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-12 border-muted-foreground/20"
                                    onClick={handlePrintReceipt}
                                    disabled={isPrinting}
                                >
                                    {isPrinting ? <span className="animate-pulse">Printing...</span> : (
                                        <>
                                            <Printer className="w-4 h-4 mr-2" /> Print
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>

                        <div className="p-6 border-t bg-muted/10">
                            <Button
                                size="lg"
                                className="w-full text-lg h-12"
                                onClick={onContinue}
                            >
                                Start New Order
                                <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
