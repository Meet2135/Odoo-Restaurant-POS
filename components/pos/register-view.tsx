"use client"

import { useState, useEffect } from "react"
import { CategoryTabs, Category } from "./category-tabs"
import { ProductGrid, Product } from "./product-grid"
import { OrderSidebar, OrderItem } from "./order-sidebar"
import { Loader2 } from "lucide-react"

export type RegisterTable = {
    id: string
    number: string
}

export function RegisterView({ table, paymentMethods, onSend }: { 
    table: RegisterTable
    paymentMethods: { id: string, name: string, type: string, upiId?: string | null }[] 
    onSend: (items: OrderItem[], payment?: any) => Promise<boolean>
}) {
    // Logic State
    const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
    const [overwriteMode, setOverwriteMode] = useState(false)
    const [cart, setCart] = useState<OrderItem[]>([])
    const [searchQuery, setSearchQuery] = useState("")
    
    // Data State
    const [activeCategory, setActiveCategory] = useState("")
    const [categories, setCategories] = useState<Category[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isSending, setIsSending] = useState(false)

    useEffect(() => {
        const loadData = async () => {
            try {
                const [catRes, prodRes] = await Promise.all([
                    fetch("/api/dashboard/categories"),
                    fetch("/api/dashboard/products")
                ])

                const cats = await catRes.json()
                const prods = await prodRes.json()

                if (Array.isArray(cats)) {
                    setCategories(cats)
                    if (cats.length > 0) setActiveCategory(cats[0].id)
                }
                if (Array.isArray(prods)) {
                    setProducts(prods)
                }
            } catch (e) {
                console.error("Failed to load POS data", e)
            } finally {
                setIsLoading(false)
            }
        }
        loadData()
    }, [])

    const handleAddToCart = (product: Product) => {
        setCart((prev) => {
            const existing = prev.find((item) => item.id === product.id)
            if (existing) {
                // If exists, select it and update qty
                setSelectedItemId(existing.id)
                setOverwriteMode(true) // Next input overwrites
                return prev.map((item) =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            }
            // If new, add and select
            const newItem = { id: product.id, name: product.name, price: product.price, quantity: 1 }
            setSelectedItemId(product.id)
            setOverwriteMode(true)
            return [...prev, newItem]
        })
    }

    const handleSendOrder = async () => {
        if (cart.length === 0 || isSending) return
        setIsSending(true)
        try {
            const success = await onSend(cart)
            if (success) {
                setCart([]) // Clear cart only on success
                setSelectedItemId(null)
            }
        } finally {
            setIsSending(false)
        }
    }

    const handlePaymentComplete = async (paymentData: any) => {
        if (cart.length === 0 || isSending) return
        setIsSending(true)
        try {
            const pMethods = paymentData.paymentMethods || []
            // PaymentOverlay passes 'type' which is the name of the method (e.g. "Cash", "Visa").
            // We need to find the corresponding ID from the 'paymentMethods' prop.
            const primaryPayment = pMethods[0]
            let methodId = "unknown"
            
            if (primaryPayment) {
                 const matchedMethod = paymentMethods.find(pm => pm.name === primaryPayment.type)
                 if (matchedMethod) {
                     methodId = matchedMethod.id
                 } else {
                     // Fallback: This should ideally not happen if data is consistent
                     // Check if 'type' matches 'type' instead of name? 
                     // PaymentMethods prop has {id, name, type}. PaymentOverlay 'type' maps to 'method.name' in addPayment.
                     // So we are matching name.
                     console.warn("Could not match payment method ID for", primaryPayment.type)
                 }
            }
            
            const apiPayment = primaryPayment ? {
                amount: paymentData.totalAmount, 
                methodId: methodId,
                reference: primaryPayment.lastFour
            } : null

            await onSend(cart, apiPayment)
            setCart([])
            setSelectedItemId(null)
        } finally {
            setIsSending(false)
        }
    }

    const handleSelectItem = (id: string) => {
        setSelectedItemId(id)
        setOverwriteMode(true) // Reset overwrite mode when selecting new item
    }

    const handleNumpadClick = (key: string) => {
        if (!selectedItemId) return

        setCart((prev) => {
            const newCart = prev.map((item) => {
                if (item.id !== selectedItemId) return item

                // Quantity Logic
                let newQty = item.quantity

                if (!isNaN(Number(key))) {
                    // Number key
                    if (overwriteMode) {
                        newQty = Number(key)
                    } else {
                        newQty = Number(`${item.quantity}${key}`)
                    }
                } else if (key === "backspace") {
                    // Backspace now behaves as "Decrement" logic as per user request
                    // "remove only 1 quantity when it's quantity reaches 0 then remove that item"
                    newQty = item.quantity - 1
                }

                return { ...item, quantity: newQty }
            })

            // Remove items with 0 quantity
            const filteredCart = newCart.filter(item => item.quantity > 0)

            // If selected item removed, clear selection
            if (!filteredCart.find(i => i.id === selectedItemId)) {
                setSelectedItemId(null)
            }

            return filteredCart
        })

        if (!isNaN(Number(key))) {
            setOverwriteMode(false) // Disable overwrite after first number input
        }
    }

    const filteredProducts = products.filter((product) => {
        if (searchQuery) {
            return product.name.toLowerCase().includes(searchQuery.toLowerCase())
        }
        return activeCategory ? product.categoryId === activeCategory : true
    })

    const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0)

    if (isLoading) {
        return <div className="flex flex-1 items-center justify-center"><Loader2 className="animate-spin" /></div>
    }

    return (
        <div className="flex h-[calc(100vh-64px)] flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b bg-white px-6 py-3">
                <div className="text-sm uppercase tracking-wide text-muted-foreground">Register</div>
                <div className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
                    <span className="text-sm font-medium text-muted-foreground">Table</span>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">{table.number}</span>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Content Area (Categories + Products) */}
                <div className="flex flex-1 flex-col gap-6 bg-muted/10 p-6 overflow-hidden">
                    <CategoryTabs
                        categories={categories}
                        activeCategory={activeCategory}
                        onCategoryChange={setActiveCategory}
                    />

                    <div className="flex-1 overflow-y-auto pr-2 pb-20">
                        <ProductGrid
                            products={filteredProducts}
                            category={activeCategory}
                            onAddToCart={handleAddToCart}
                        />
                    </div>
                </div>

                {/* Right Sidebar (Order Summary) */}
                <div className="w-100 shrink-0">
                    <OrderSidebar
                        items={cart}
                        total={total}
                        tableNumber={table.number}
                        paymentMethods={paymentMethods}
                        onSend={handleSendOrder}
                        searchValue={searchQuery}
                        onSearch={setSearchQuery}
                        selectedItemId={selectedItemId}
                        onSelectItem={handleSelectItem}
                        onNumpadClick={handleNumpadClick}
                        onPaymentComplete={handlePaymentComplete}
                    />
                </div>
            </div>
        </div>
    )
}
