"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Monitor, ShoppingBag, LayoutGrid, Loader2, AlertCircle, Settings } from "lucide-react"
import { cn, formatCurrency } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { RegisterView } from "@/components/pos/register-view"
import { OrderItem } from "@/components/pos/order-sidebar"


type Floor = {
    id: string
    name: string
    tables: Table[]
}

type Table = {
    id: string
    number: string
    floorId: string
    seats: number
    isActive: boolean
    status: "AVAILABLE" | "OCCUPIED" | "RESERVED"
}

export default function POSTerminalPage() {
    const [activeTab, setActiveTab] = useState("table")
    const [activeFloorId, setActiveFloorId] = useState<string>("")
    const [selectedTable, setSelectedTable] = useState<Table | null>(null)
    const [showSettings, setShowSettings] = useState(false)
    const [isClosing, setIsClosing] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const params = useParams<{ id: string }>()
    const sessionId = params?.id
    const router = useRouter()

    const [paymentMethods, setPaymentMethods] = useState<{ id: string, name: string, type: string, upiId?: string | null }[]>([])
    const [floors, setFloors] = useState<Floor[]>([])
    const [tables, setTables] = useState<Table[]>([])

    const closeSession = useCallback(async (opts?: { keepalive?: boolean }) => {
        if (!sessionId) return

        try {
            await fetch("/api/pos/session", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ sessionId }),
                cache: "no-store",
                keepalive: opts?.keepalive,
            })
        } catch (error) {
            console.error("Failed to close session", error)
        }
    }, [sessionId])

    const handleCloseSession = async () => {
        if (isClosing) return
        setIsClosing(true)
        try {
            await closeSession()
            router.push("/dashboard")
        } finally {
            setIsClosing(false)
        }
    }

    // Fetch Session Details
    const fetchSession = useCallback(async () => {
        if (!sessionId) return;
        try {
            const res = await fetch(`/api/pos/session/${sessionId}`)
            const data = await res.json()
            
            if (data.terminal) {
                // Fetch Payment Methods specifically as requested
                try {
                    const pmRes = await fetch(`/api/pos/${data.terminal.id}/payment-methods`);
                    if (pmRes.ok) {
                        const pms = await pmRes.json();
                        setPaymentMethods(pms);
                    } else if (data.terminal.paymentMethods) {
                         // Fallback to session data
                        setPaymentMethods(data.terminal.paymentMethods)
                    }
                } catch (e) {
                     // Fallback to session data
                     if (data.terminal.paymentMethods) {
                        setPaymentMethods(data.terminal.paymentMethods)
                    }
                }

                if (data.terminal.floors) {
                    setFloors(data.terminal.floors)
                    
                    // Flatten tables from floors
                    const allTables: Table[] = []
                    data.terminal.floors.forEach((f: any) => {
                        if (f.tables) allTables.push(...f.tables)
                    })
                    setTables(allTables)

                    // Set active floor to first one if not set
                    // Note: We don't want to reset active floor if already set and still valid
                    // But init logic should only happen once ideally. 
                    // Let's assume re-fetching updates table status mostly.
                    if (data.terminal.floors.length > 0 && !activeFloorId) {
                        setActiveFloorId(data.terminal.floors[0].id)
                    }
                }
            }
        } catch (err) {
           console.error("Failed to fetch session", err)
        }
    }, [sessionId, activeFloorId]) // Added activeFloorId to deps but check logic inside to avoid reset

    useEffect(() => {
        fetchSession()
    }, [fetchSession])

    // Refetch when settings open to ensure fresh table status
    useEffect(() => {
        if (showSettings) {
             fetchSession()
        }
    }, [showSettings, fetchSession])

    useEffect(() => {
        const handlePageHide = () => {
            // best-effort close when tab/window is closed or navigated away
            closeSession({ keepalive: true })
        }

        window.addEventListener("pagehide", handlePageHide)
        window.addEventListener("beforeunload", handlePageHide)

        return () => {
            window.removeEventListener("pagehide", handlePageHide)
            window.removeEventListener("beforeunload", handlePageHide)
        }
    }, [closeSession])

    const handleCreateOrder = async (items: OrderItem[], payment?: any) => {
        if (!sessionId || !selectedTable) return false;
        
        try {
            const status = payment ? "PAID" : "CONFIRMED"
            const kitchenStatus = payment ? "COMPLETED" : "TO_COOK" // Simplification: Paid orders might still need cooking, but user asked for "Pay now" vs "Send to cooking".
            // Actually, if paid, it should still go to kitchen probably, but with PAID status.
            // Requirement: "if send then the order goes to the cooking and payment is done at the end"
            // "selects payment and pay right now... "
            
            const res = await fetch("/api/pos/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sessionId,
                    tableId: selectedTable.id,
                    items,
                    totalAmount: items.reduce((acc, i) => acc + (i.price * i.quantity), 0),
                    status, 
                    kitchenStatus: "TO_COOK", // Always needs cooking
                    payment
                })
            });

            if (!res.ok) {
                const err = await res.json();
                console.error("Order failed", err);
                return false;
            }
            
            // Success
            // Update local table status to OCCUPIED immediately
            setTables(prev => prev.map(t => t.id === selectedTable.id ? { ...t, status: "OCCUPIED" } : t));
            setSelectedTable(null);
            setActiveTab("table"); // Go back to table view
            return true; 
        } catch (e) {
            console.error("Order error", e);
            return false;
        }
    }

    // Filter tables by active floor
    const currentTables = tables.filter(table => table.floorId === activeFloorId)

    return (
        <div className="min-h-screen bg-muted/10 flex flex-col">
            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-border/50 sticky top-0 z-10 px-6 h-16 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                    <Link
                        href="/dashboard"
                        className="text-xl font-serif font-bold text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                    >
                        RestroBit POS
                    </Link>
                </div>

                <nav className="flex items-center gap-2 bg-muted/30 p-1 rounded-lg">
                    <Button
                        variant={activeTab === "table" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setActiveTab("table")}
                        className={cn("gap-2", activeTab === "table" ? "bg-white text-primary shadow-sm hover:bg-white" : "text-muted-foreground")}
                    >
                        <LayoutGrid className="h-4 w-4" />
                        Table
                    </Button>
                    <Button
                        variant={activeTab === "register" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => selectedTable && setActiveTab("register")}
                        disabled={!selectedTable}
                        className={cn(
                            "gap-2",
                            activeTab === "register" ? "bg-white text-primary shadow-sm hover:bg-white" : "text-muted-foreground",
                            !selectedTable && "opacity-50"
                        )}
                    >
                        <Monitor className="h-4 w-4" />
                        Register
                    </Button>
                    <Button
                        variant={activeTab === "orders" ? "default" : "ghost"}
                        size="sm"
                        onClick={() => setActiveTab("orders")}
                        className={cn("gap-2", activeTab === "orders" ? "bg-white text-primary shadow-sm hover:bg-white" : "text-muted-foreground")}
                    >
                        <ShoppingBag className="h-4 w-4" />
                        Orders
                    </Button>
                </nav>

                <div className="flex items-center gap-3">
                     <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowSettings(true)}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <Settings className="h-4 w-4 mr-2" />
                        Settings
                    </Button>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCloseSession}
                        disabled={isClosing}
                        className="border-destructive text-destructive hover:bg-destructive/10"
                    >
                        {isClosing ? "Closing..." : "Close Session"}
                    </Button>
                </div>
            </header>

            {/* Settings Dialog */}
            <Dialog open={showSettings} onOpenChange={setShowSettings}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>POS Settings</DialogTitle>
                        <DialogDescription>Manage terminal settings and tables.</DialogDescription>
                    </DialogHeader>
                    
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Table Management</h3>
                            <div className="border rounded-md divide-y">
                                {tables.filter(t => t.status !== "AVAILABLE").length === 0 ? (
                                    <div className="p-4 text-center text-muted-foreground text-sm">All tables are available.</div>
                                ) : (
                                    tables.filter(t => t.status !== "AVAILABLE").map(t => {
                                        const floorName = floors.find(f => f.id === t.floorId)?.name || "Unknown Floor";
                                        return (
                                            <div key={t.id} className="flex items-center justify-between p-3 bg-muted/5">
                                                <div className="flex items-center gap-3">
                                                     <div className="flex flex-col">
                                                        <span className="font-medium">{t.number}</span>
                                                        <span className="text-xs text-muted-foreground">{floorName}</span>
                                                     </div>
                                                     <span className={cn(
                                                        "text-xs px-2 py-0.5 rounded-full border",
                                                        t.status === "OCCUPIED" ? "bg-red-50 text-red-700 border-red-200" : "bg-yellow-50 text-yellow-700 border-yellow-200"
                                                     )}>
                                                        {t.status}
                                                     </span>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Main Content Area */}
            <main className={cn(
                "flex-1 overflow-auto",
                activeTab !== "register" && "p-6 md:p-8 lg:p-10" // Only add padding for non-register views
            )}>
                {activeTab === "table" && (
                    <div className="max-w-7xl mx-auto space-y-8">
                        {/* Floor Selection Header */}
                        <div className="flex flex-col gap-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-serif font-medium text-zinc-900">Floor View</h2>
                                <div className="text-sm text-muted-foreground">
                                    Total Tables: <span className="font-medium text-foreground">{currentTables.length}</span>
                                </div>
                            </div>

                            {/* Floor Tabs */}
                            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
                                {floors.map((floor) => (
                                    <Button
                                        key={floor.id}
                                        variant={activeFloorId === floor.id ? "default" : "outline"}
                                        onClick={() => setActiveFloorId(floor.id)}
                                        className={cn(
                                            "rounded-full px-6 h-10 transition-all duration-300",
                                            activeFloorId === floor.id
                                                ? "bg-primary text-primary-foreground shadow-md scale-105"
                                                : "bg-white border-zinc-200 text-zinc-600 hover:border-primary/50 hover:text-primary hover:bg-primary/5"
                                        )}
                                    >
                                        {floor.name}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Tables Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8 justify-items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {currentTables.map((table) => (
                                <Card
                                    key={table.id}
                                    className={cn(
                                        "w-32 h-32 md:w-40 md:h-40 flex items-center justify-center cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-1 relative group border-2",
                                        "bg-white/80 backdrop-blur-sm",
                                        selectedTable?.id === table.id
                                            ? "border-primary ring-2 ring-primary/20 shadow-xl scale-105"
                                            : "border-primary/10 hover:border-primary/40",
                                        // Status based styling
                                        !table.isActive && "bg-muted border-muted-foreground/20 opacity-50 pointer-events-none",
                                        table.status === "OCCUPIED" && "bg-red-50 border-red-200 pointer-events-none opacity-80",
                                        table.status === "RESERVED" && "bg-yellow-50 border-yellow-200 pointer-events-none opacity-80"
                                    )}
                                    onClick={() => {
                                        if (!table.isActive || table.status === "OCCUPIED" || table.status === "RESERVED") return;
                                        setSelectedTable(table)
                                        setActiveTab("register")
                                    }}
                                >
                                    <CardContent className="p-0 flex flex-col items-center justify-center h-full gap-1">
                                        <span className={cn(
                                            "text-3xl md:text-4xl font-serif font-bold transition-colors group-hover:scale-110 duration-300",
                                            "text-primary/70 group-hover:text-primary",
                                            table.status === "OCCUPIED" && "text-red-700 group-hover:text-red-700",
                                            table.status === "RESERVED" && "text-yellow-700 group-hover:text-yellow-700"
                                        )}>
                                            {table.number}
                                        </span>
                                        <div className="flex flex-col items-center">
                                            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                                                {table.status === "OCCUPIED" ? "Occupied" : table.status === "RESERVED" ? "Reserved" : `${table.seats} Seats`}
                                            </span>
                                        </div>
                                    </CardContent>

                                    {/* Table Decor elements */}
                                    <div className={cn(
                                        "absolute inset-2 border border-dashed rounded-md pointer-events-none opacity-30 border-zinc-200",
                                        table.status === "OCCUPIED" && "border-red-300 opacity-50"
                                    )} />
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === "register" && selectedTable && (
                    <RegisterView 
                        table={selectedTable} 
                        paymentMethods={paymentMethods} 
                        onSend={handleCreateOrder}
                    />
                )}

                {activeTab === "orders" && (
                    <OrdersList sessionId={sessionId} />
                )}
            </main>
        </div>
    )
}

function OrdersList({ sessionId }: { sessionId: string }) {
    const [orders, setOrders] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!sessionId) return
        const fetchOrders = async () => {
             try {
                 const res = await fetch(`/api/pos/orders?sessionId=${sessionId}`)
                 if (res.ok) {
                     setOrders(await res.json())
                 }
             } catch(e) { console.error(e) }
             finally { setLoading(false) }
        }
        fetchOrders()
        // Optional: Poll every 10s or use SWR
        const interval = setInterval(fetchOrders, 10000)
        return () => clearInterval(interval)
    }, [sessionId])

    if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin" /></div>

    if (orders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
                 <ShoppingBag className="h-10 w-10 mb-2 opacity-20" />
                 <p>No orders placed in this session yet.</p>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-4">
            <h2 className="text-2xl font-serif font-bold mb-6">Session Orders</h2>
            <div className="grid gap-4">
                {orders.map((order) => (
                    <Card key={order.id} className="overflow-hidden">
                        <div className="flex items-center justify-between p-4 bg-muted/30 border-b">
                            <div className="flex items-center gap-4">
                                <span className="font-bold text-lg">{order.orderNumber}</span>
                                <span className={cn(
                                    "px-2 py-0.5 text-xs rounded-full font-medium border",
                                    order.status === "PAID" ? "bg-green-100 text-green-700 border-green-200" :
                                    order.status === "CONFIRMED" ? "bg-blue-100 text-blue-700 border-blue-200" :
                                    "bg-gray-100 text-gray-700 border-gray-200"
                                )}>
                                    {order.status}
                                </span>
                                <span className={cn(
                                    "px-2 py-0.5 text-xs rounded-full font-medium border",
                                    order.kitchenStatus === "COMPLETED" ? "bg-green-50 text-green-600 border-green-100" :
                                    order.kitchenStatus === "PREPARING" ? "bg-yellow-50 text-yellow-600 border-yellow-100" :
                                    "bg-red-50 text-red-600 border-red-100"
                                )}>
                                    Kitchen: {order.kitchenStatus}
                                </span>
                            </div>
                            <div className="text-sm text-muted-foreground">
                                {order.table ? `Table ${order.table.number}` : "No Table"}
                            </div>
                        </div>
                        <div className="p-4">
                            <ul className="space-y-1 text-sm">
                                {order.items.map((item: any) => (
                                    <li key={item.id} className="flex justify-between">
                                        <span>{item.quantity} x {item.name}</span>
                                        <span className="text-muted-foreground">{formatCurrency(item.price * item.quantity)}</span>
                                    </li>
                                ))}
                            </ul>
                            <div className="mt-4 pt-4 border-t flex justify-between items-center font-medium">
                                <span>Total</span>
                                <span className="text-lg">{formatCurrency(order.totalAmount)}</span>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    )
}
